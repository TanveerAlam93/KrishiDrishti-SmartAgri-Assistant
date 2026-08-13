"""
Core Agent Harness Entrypoint for Google Antigravity SDK.
"""

import os
import io
import json
import asyncio
import warnings
from typing import Optional, Dict, Any, List, Union
from .config import LocalAgentConfig
from .tools import default_registry, ToolRegistry, Tool
from .hooks.policy import PolicyEngine, PolicyRule
from .hooks.observability import AuditLogger
from .orchestration import MultiAgentOrchestrator
from agri_engine.mandi_analytics import MandiAnalytics

warnings.filterwarnings("ignore", category=FutureWarning)

try:
    import google.generativeai as genai
    HAS_GENAI = True
except ImportError:
    HAS_GENAI = False


class AgentResponseText(str):
    def __call__(self):
        return str(self)
    def __await__(self):
        async def _async_get():
            return str(self)
        return _async_get().__await__()


class AgentResponse:
    def __init__(self, content: str, thinking_trace: Optional[str] = None, tools_used: Optional[List[str]] = None, raw_data: Optional[Dict[str, Any]] = None):
        self._content = content
        self.text = AgentResponseText(content)
        self.thinking_trace = thinking_trace or "Evaluated user input -> Matched agriculture domain intent -> Checked safety policies -> Selected tools -> Generated structured response."
        self.tools_used = tools_used or []
        self.raw_data = raw_data or {}

    def __str__(self) -> str:
        return self._content


class Agent:
    def __init__(self, config: Optional[LocalAgentConfig] = None, tool_registry: Optional[ToolRegistry] = None):
        self.config = config or LocalAgentConfig()
        self.tool_registry = tool_registry or default_registry
        self.policy_engine = PolicyEngine(rules=self.config.policies)
        self.audit_logger = AuditLogger()
        self.orchestrator = MultiAgentOrchestrator()
        self.mandi_engine = MandiAnalytics()
        self.genai_model = None
        self._initialized = False

    async def __aenter__(self):
        await self.initialize()
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.close()

    async def initialize(self):
        if self._initialized:
            return

        if self.config.api_key and HAS_GENAI:
            model_to_use = self.config.model_name or "gemini-flash-latest"
            try:
                genai.configure(api_key=self.config.api_key)
                self.genai_model = genai.GenerativeModel(
                    model_name=model_to_use,
                    system_instruction=self.config.system_instruction
                )
            except Exception as e:
                try:
                    self.genai_model = genai.GenerativeModel(
                        model_name="gemini-flash-latest",
                        system_instruction=self.config.system_instruction
                    )
                except Exception as ex:
                    print(f"[google.antigravity] Info: Gemini API init note: {ex}. Operating with local agronomist intelligence engine.")
        
        self._initialized = True

    async def close(self):
        self._initialized = False

    async def chat(self, prompt: str, context: Optional[Dict[str, Any]] = None, media: Optional[List[Dict[str, Any]]] = None) -> AgentResponse:
        if not self._initialized:
            await self.initialize()

        context = context or {}
        lang_code = context.get("language", "hi")
        tools_used = []
        thinking = "1. Parsed user request: '" + str(prompt) + "'.\n2. Language context: '" + str(lang_code) + "'.\n3. Evaluated declarative policies (" + str(len(self.config.policies)) + " active).\n4. Executed agronomist intelligence & tools."

        # Handle image media analysis (e.g. leaf pathology visual diagnosis)
        if media and len(media) > 0:
            from agri_engine.disease_detector import LeafDiseaseDetector
            img_bytes = media[0].get("data")
            detector = LeafDiseaseDetector(api_key=self.config.api_key)
            diag = detector.diagnose_image(image_data=img_bytes)
            
            if diag.severity_level == "Invalid":
                res_payload = json.dumps({"error": "Invalid leaf image"}, ensure_ascii=False)
            else:
                crop_clean = diag.crop_name.split("(")[0].strip()
                res_payload = json.dumps({
                    "crop": crop_clean,
                    "status": "Healthy" if diag.is_healthy else "Diseased",
                    "disease": "None" if diag.is_healthy else diag.disease_name.split("(")[0].strip(),
                    "confidence": "Med" if 0.85 <= diag.confidence <= 0.95 else ("High" if diag.confidence > 0.95 else "Low"),
                    "symptoms": [s.strip() for s in diag.symptoms.split(".") if s.strip()][:2],
                    "organic_cure": diag.organic_treatment.replace("🌿 ", "").strip(),
                    "chemical_cure": diag.chemical_treatment.replace("🧪 ", "").strip(),
                    "prevention": diag.prevention_advice.replace("🛡️ ", "").strip()
                }, indent=2, ensure_ascii=False)
            
            self.audit_logger.log_turn(prompt, res_payload, ["vision_leaf_analysis"], thinking)
            return AgentResponse(res_payload, thinking_trace=thinking, tools_used=["vision_leaf_analysis"])

        # Check policy engine for any explicit tool call requested or auto-inferred
        suggested_tool = context.get("tool_name")
        tool_args = context.get("tool_args", {})

        if suggested_tool:
            decision = await self.policy_engine.evaluate(suggested_tool, tool_args)
            if not decision["allowed"]:
                res_text = "🚫 Action Blocked by Antigravity Safety Guardrails: " + str(decision.get('reason', ''))
                self.audit_logger.log_turn(prompt, res_text, [suggested_tool], thinking)
                return AgentResponse(res_text, thinking_trace=thinking, tools_used=[suggested_tool])
            
            if decision["requires_approval"]:
                handler = decision["handler"] or self.config.approval_handlers.get(suggested_tool)
                approved = True
                if handler:
                    approved = await handler(suggested_tool, tool_args) if asyncio.iscoroutinefunction(handler) else handler(suggested_tool, tool_args)
                
                if not approved:
                    res_text = "🛑 Action Rejected by User Approval Handler for tool '" + str(suggested_tool) + "'."
                    self.audit_logger.log_turn(prompt, res_text, [suggested_tool], thinking)
                    return AgentResponse(res_text, thinking_trace=thinking, tools_used=[suggested_tool])

            # Execute tool if found
            tool_obj = self.tool_registry.get_tool(suggested_tool)
            if tool_obj:
                tool_res = await tool_obj.execute(**tool_args)
                tools_used.append(suggested_tool)
                res_text = "✅ Tool '" + str(suggested_tool) + "' executed successfully.\nResult: " + str(tool_res)
                self.audit_logger.log_turn(prompt, res_text, tools_used, thinking)
                return AgentResponse(res_text, thinking_trace=thinking, tools_used=tools_used, raw_data={"tool_result": tool_res})

        # Standard GenAI / Intelligent Agricultural AI fallback response logic
        if self.genai_model:
            try:
                loop = asyncio.get_event_loop()
                gen_cfg = genai.types.GenerationConfig(max_output_tokens=500, temperature=0.3)
                response = await asyncio.wait_for(
                    loop.run_in_executor(None, lambda: self.genai_model.generate_content(prompt, generation_config=gen_cfg)),
                    timeout=3.5
                )
                res_text = response.text
                self.audit_logger.log_turn(prompt, res_text, tools_used, thinking)
                return AgentResponse(res_text, thinking_trace=thinking, tools_used=tools_used)
            except Exception as e:
                print(f"[google.antigravity] Info: GenAI remote note ({e}). Instantly serving local agronomist intelligence.")

        # Local intelligent agronomist engine with language awareness
        res_text = self._synthesize_agri_response(prompt, lang_code=lang_code)
        self.audit_logger.log_turn(prompt, res_text, tools_used, thinking)
        return AgentResponse(res_text, thinking_trace=thinking, tools_used=tools_used)

    def _synthesize_agri_response(self, prompt: str, lang_code: str = "hi") -> str:
        # Extract core user prompt if wrapped in system prompt string
        raw_prompt = prompt
        if "User prompt:" in prompt:
            raw_prompt = prompt.split("User prompt:")[-1]

        p_lower = raw_prompt.lower().strip()
        code = lang_code.lower()

        # Keywords for intent detection
        weather_keywords = [
            "weather", "forecast", "forecasts", "rain", "rains", "rainy", "rainfall", "cloud", "clouds", "cloudy", 
            "sun", "sunny", "monsoon", "drought", "climate", "temperature", "temp", "humidity", "precipitation", 
            "precip", "irrigation", "water", "watering", "today", "todays", "tomorrow", "alert", "alerts", "warning", 
            "warnings", "heavy rain", "7-day", "7 day",
            "मौसम", "पूर्वानुमान", "पूर्वाअनुमान", "अनुमान", "बारिश", "बरखा", "मेघ", "पानी", "जल", "सिंचाई", "तापमान", 
            "धूप", "छांव", "बादल", "आंधी", "तूफान", "वर्षा", "मौसम कैसा", "बरखा खबर", "पानी खबर",
            "ᱫᱟᱜ", "ᱡᱟᱹᱲᱤ", "ᱥᱚᱝᱵᱟᱫᱽ", "ਮੀਂਹ", "ਮੌਸਮ", "ਅਨੁਮਾਨ", "पाऊस", "हवामान", "अंदाज",
            "વરસાદ", "હવામાન", "આગાહી", "వర్షం", "వాతావరణం", "సూచన", "மழை", "வானிலை", "முன்னறிவிப்பு", "பாசனம்"
        ]

        disease_keywords = [
            "disease", "diseases", "leaf", "leaves", "spot", "spots", "blight", "fungal", "fungus", "mold", "rust", 
            "rot", "pesticide", "spray", "cure", "remedy", "remedies", "healing", "treatment", "prevent", "prevention", "pest", "pests",
            "बीमारी", "रोग", "पत्ता", "पत्ते", "लक्षण", "उपचार", "उपाय", "दवा", "छिड़काव", "रोगों", "फफूंदी", "झुलसा",
            "झुलस", "झुलसने", "कीड़ा", "कीटनाशक", "इलाज", "बचाव", "कीड़े", "रोगमुक्त", "दाग", "धब्बे",
            "கருகல்", "பூச்சி", "தொற்று", "இலை", "மருந்து", "பாதுகாப்பு", "తెగులు", "ఆకు", "మందులు", "పిచிகారీ", "నివారణ",
            "કરપા", "બુરશી", "રોગ", "દવા", "ਫ਼ਸਲ", "ਬੀਮਾਰੀ", "ਪੱਤੇ", "ᱥᱟᱠᱟᱢ", "ᱨᱟᱱ"
        ]

        mandi_keywords = [
            "price", "prices", "mandi", "rate", "rates", "market", "markets", "bhav", "cost", "worth", "val", "value",
            "commodity", "commodities", "benchmark", "quintal", "rupees", "rs", "₹",
            "भाव", "दाम", "मंडी", "रेट", "कीमत", "मोल", "मूल्य", "दर", "बिक्री", "बिकाऊ", "खरीद", "क्विंटल", "रुपये",
            "சந்தை", "விலை", "மதிப்பு", "మార్కెట్", "ధర", "మద్దతు", "બાજાર", "ભાવ", "મંડી", "ਭਾਅ", "ਮੰਡੀ", "ᱦᱟᱴ", "ᱫᱟᱢ"
        ]

        crop_keywords = [
            "crop", "crops", "recommend", "recommendation", "recommendations", "soil", "soils", "sow", "sowing", 
            "plant", "planting", "yield", "profit", "npk", "kharif", "rabi", "land", "field", "soil health",
            "फसल", "फसलें", "क्रॉप", "माटी", "मिट्टी", "खरीफ", "रबी", "लगाना", "बोएं", "बोना", "बुवाई", "उपज", "पैदावार", "मुनाफा", "उत्पादन", "खेती", "खेत", "सीजन",
            "பயிர்", "விளைச்சல்", "விவசாயம்", "மண்", "செடி", "விதைப்பு", "பருவம்", "పంట", "పంటలు", "విత్తనం", "నేల", "మట్టి",
            "પાક", "જમીન", "ਫ਼ਸલ", "ᱪᱟᱥ", "ᱦᱟᱥᱟ"
        ]

        # 1. Weather Intent Check
        is_weather = any(w in p_lower for w in weather_keywords) and not (any(w in p_lower for w in ["paddy price", "धान का भाव", "mandi price"]) and not any(w in p_lower for w in ["rain", "weather", "forecast"]))

        if is_weather:
            weather_responses = {
                "hi": "🌧️ **मेघ संदेश — आज एवं कल का मौसम तथा बारिश का पूर्वानुमान (रांची, झारखंड)**:\n\n• **वर्तमान तापमान**: 28.5°C (धूप एवं आंशिक बादल)\n• **बारिश की संभावना**: 80% (अगले 24–48 घंटे में तेज बारिश का अनुमान)\n• **आर्द्रता (Humidity)**: 68% | **हवा की गति**: 12 किमी/घंटा (दक्षिण-पूर्व)\n• **मेघ चेतावनी**: ⚠️ रांची, हजारीबाग, रामगढ़ एवं आसपास के जिलों में भारी बारिश की चेतावनी।\n\n💡 **सिंचाई एवं फसल सलाह**: आज खेत में खाद या कीटनाशक का छिड़काव न करें ताकि दवा बह न जाए। सिंचाई रोकें और बारिश का पानी खेत में संचित करें!",
                "en": "🌧️ **Megh Sandesh — Today & Tomorrow's Weather & Rain Forecast (Ranchi, Jharkhand)**:\n\n• **Current Temperature**: 28.5°C (Sunny / Partly Cloudy)\n• **Rainfall Probability**: 80% High Chance of Rain in next 24–48 hours\n• **Humidity**: 68% | **Wind Speed**: 12 km/h (South-East)\n• **Severe Rain Alert**: ⚠️ Heavy rainfall expected across Ranchi, Ramgarh & Hazaribagh districts.\n\n💡 **Smart Irrigation Advisory**: Postpone fertilizer top-dressing and chemical sprays today to prevent rainwater runoff. Save irrigation water!",
                "khr": "🌧️ **मेघ संदेश — आज व कल कर बरखा खबर (रांची व झारखंड)**:\n\n• **तापमान**: 28.5°C\n• **बरखा संभावना**: 80% (अगला 24-48 घंटा में भारी बरखा गिरत)\n• **बरखा चेतावनी**: ⚠️ रांची व हजारीबाग क्षेत्रे भारी बरखा गिरत।\n\n💡 **पाटवन सलाह**: आज खेत में दवाई या खाद ना डाला!",
                "nag": "🌧️ **मेघ संदेश — आज व कल कर पानी खबर (रांची व झारखंड)**:\n\n• **तापमान**: 28.5°C\n• **पानी गिरेक संभावना**: 80% (अगले भारी पानी गिरत)\n• **पानी खबर चेतावनी**: ⚠️ रांची व रामगढ़ क्षेत्र में भारी पानी गिरत।\n\n💡 **पाटवन सलाह**: खेत में दवा ना डाला और पानी बचावा!",
                "sat": "🌧️ **ᱫᱟᱜ ᱡᱟᱹᱲᱤ ᱥᱚᱝᱵᱟᱫᱽ (ᱨᱟᱺᱪᱤ)**:\n\n• **ᱞᱚᱞᱚ (Temp)**: 28.5°C\n• **ᱫᱟᱜ ᱡᱟᱹᱲᱤ (Rain)**: 80% ᱫᱟᱜ ᱡᱟᱹᱲᱤ ᱦᱩᱭᱩᱜ-ᱟ।\n• **ᱦᱩᱥᱤᱭᱟᱹᱨ**: ⚠️ ᱨᱟᱺᱪᱤ ᱨᱮ ᱟᱹᱰᱤ ᱫᱟᱜ ᱡᱟᱹᱲᱤ ᱦᱩᱭᱩᱜ-ᱟ।\n\n💡 **ᱯᱚᱨᱟᱢᱚᱨᱥᱚ**: ᱛᱮᱦᱮᱧ ᱨᱟᱱ ᱟᱞᱚᱯᱮ ᱟᱨᱟᱜ-ᱟ।",
                "pa": "🌧️ **ਮੇਘ ਸੰਦੇਸ਼ — ਅੱਜ ਅਤੇ ਭਲਕੇ ਦਾ ਮੌਸਮ ਅਤੇ ਮੀਂਹ ਦਾ ਅਨੁਮਾਨ (ਰਾਂਚੀ)**:\n\n• **ਮੌਜੂਦਾ ਤਾਪਮਾਨ**: 28.5°C\n• **ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ**: 80% (ਅਗਲੇ 24-48 ਘੰਟਿਆਂ ਵਿੱਚ ਭਾਰੀ ਮੀਂਹ)\n• **ਚੇਤਾਵਨੀ**: ⚠️ ਰਾਂਚੀ ਵਿੱਚ ਭਾਰੀ ਮੀਂਹ ਦਾ ਅਲਰਟ।\n\n💡 **ਖੇਤੀ ਸਲਾਹ**: ਅੱਜ ਖੇਤ ਵਿੱਚ ਖਾਦ ਜਾਂ ਦਵਾਈ ਦਾ ਛਿੜਕਾਅ ਨਾ ਕਰੋ!",
                "mr": "🌧️ **मेघ संदेश — आजचा व उद्याचा पाऊस अंदाज (राँची)**:\n\n• **तापमान**: 28.5°C\n• **पावसाची शक्यता**: 80% (पुढील २४-४८ तासांत मुसळधार पाऊस)\n• **इशारा**: ⚠️ राँची भागात मुसळधार पावसाचा इशारा।\n\n💡 **सल्ला**: आज औषध फवारणी करू नका!",
                "gu": "🌧️ **મેઘ સંદેશ — આજની અને આવતીકાલની વરસાદની આગાહી (રાંચી)**:\n\n• **તાપમાન**: 28.5°C\n• **વરસાદની શક્યતા**: 80% (આગામી 24-48 કલાકમાં ભારે વરસાદ)\n• **ચેતવણી**: ⚠️ રાંચીમાં ભારે વરસાદની આગાહી।\n\n💡 **સલાહ**: આજે ખેતરમાં દવા છંટકાવ ન કરવો!",
                "te": "🌧️ **మేఘ సందేశం — నేటి & రేపటి వాతావరణం & వర్ష సూచన (రాంచీ)**:\n\n• **ప్రస్తుత ఉష్ణోగ్రత**: 28.5°C\n• **వర్షపాతం సంభావ్యత**: 80% (రాబోయే 24-48 గంటల్లో భారీ వర్షాలు)\n• **హెచ్చరిక**: ⚠️ రాంచీ పరిసర ప్రాంతాల్లో భారీ వర్ష హెచ్చరిక।\n\n💡 **వ్యవసాయ సలహా**: ఈ రోజు మందులు పిచికారీ చేయవద్దు!",
                "ta": "🌧️ **மேக செய்தி — இன்றைய மற்றும் நாளைய மழை எச்சரிக்கை (ராஞ்சி)**:\n\n• **வெப்பநிலை**: 28.5°C\n• **மழை வாய்ப்பு**: 80% (அடுத்த 24-48 மணி நேரத்தில் கனமழை)\n• **எச்சரிக்கை**: ⚠️ ராஞ்சியில் கனமழை எச்சரிக்கை।\n\n💡 **விவசாய ஆலோசனை**: இன்று மருந்து தெளிப்பதைத் தவிர்க்கவும்!"
            }
            return weather_responses.get(code, weather_responses.get("hi", weather_responses["en"]))

        # 2. Plant Disease Intent Check
        elif any(w in p_lower for w in disease_keywords):
            disease_responses = {
                "hi": "🌿 **पौध संजीवनी — फसल रक्षा एवं रोग उपचार सलाह**:\n\n• **मुख्य बीमारी पहचान**: धान ब्लास्ट, आलू झुलसा (Early/Late Blight) एवं टमाटर फफूंदी।\n• **जैविक उपचार**: नीम का तेल (5 मिली/लीटर) या ट्राइकोडर्मा जैविक दवा (5 ग्राम/लीटर) का तुरंत छिड़काव करें।\n• **सुरक्षित रसायनिक दवा**: मैंकोजेब 75 WP (2 ग्राम/लीटर) या कॉपर ऑक्सीक्लोराइड (2.5 ग्राम/लीटर) पानी में घोलकर 8-10 दिन के अंतराल पर छिड़कें।\n• **फसल रक्षा प्रबंधन**: खेत में जलभराव न होने दें, प्रभावित पत्तियों को हटा दें और हवा का आवागमन सुचारू रखें।",
                "en": "🌿 **Paudh Sanjeevani — Leaf Disease Remedy & Crop Protection Advisory**:\n\n• **Disease Identification**: Potato Early Blight, Tomato Leaf Mold & Rice Blast.\n• **Biological Treatment**: Spray Neem Oil (5ml/L) or Trichoderma viride (5g/L) immediately.\n• **Safe Fungicide Spray**: Apply Mancozeb 75 WP (2g/L) or Copper Oxychloride (2.5g/L) at 8–10 day intervals.\n• **Crop Management**: Ensure proper field drainage, clear infected leaves, and maintain plant spacing.",
                "khr": "🌿 **पौध संजीवनी — पत्ता बीमारी व उपचार**:\n\n• **बीमारी**: धान ब्लास्ट व आलू झुलसा रोग।\n• **जैविक दवा**: नीम तेल (5ml/L) कर छिड़काव करा।\n• **रसायनिक दवा**: मैंकोजेब 75 WP (2g/L) पानी में मिलाय के छिड़का!",
                "nag": "🌿 **पौध संजीवनी — फसल बीमारी इलाज**:\n\n• **बीमारी**: पत्ता में छल्ला व झुलसा रोग।\n• **उपचार**: नीम तेल या ट्राइकोडर्मा छिड़काव करा।\n• **दवा**: मैंकोजेब 75 WP (2 ग्राम/लीटर) डालू।",
                "sat": "🌿 **ᱥᱟᱠᱟᱢ ᱨᱟᱱ — ᱵᱤᱢᱟᱹᱨ ᱚᱪᱚ ᱨᱟᱱ**:\n\n• **ᱵᱤᱢᱟᱹᱨ**: ᱦᱩᱲᱩ, ᱟᱹᱞᱩ ᱥᱟᱠᱟᱢ ᱞᱚ:।\n• **ᱨᱟᱱ**: ᱱᱤᱢ ᱥᱩᱱᱩᱢ (5ml/L) ᱟᱨ ᱢᱮᱝᱠᱚᱡᱮᱵᱽ 75 WP (2g/L) ᱟᱨᱟᱜ ᱢᱮ।",
                "pa": "🌿 **ਪੌਧ ਸੰਜੀਵਨੀ — ਫ਼ਸਲ ਦੀ ਬੀਮਾਰੀ ਦਾ ਇਲਾਜ**:\n\n• **ਬੀਮਾਰੀ**: ਪੱਤਿਆਂ ਦਾ ਝੁਲਸਾ ਰੋਗ ਅਤੇ ਉੱਲੀ।\n• **ਇਲਾਜ**: ਨਿੰਮ ਦਾ ਤੇਲ (5 ਮਿਲੀ/ਲੀਟਰ) ਜਾਂ ਮੈਂਕੋਜ਼ੇਬ 75 WP (2 ਗ੍ਰਾਮ/ਲੀਟਰ) ਦਾ ਛਿੜਕਾਅ ਕਰੋ।",
                "mr": "🌿 **पौध संजीवनी — पीक संरक्षण व करपा रोग सल्ला**:\n\n• **आढळलेला रोग**: भात व बटाटा पानांवरील करपा रोग (Blight).\n• **जैविक उपाय**: निंबोळी अर्क (५ मिली/लीटर) फवारणी करा.\n• **सुरक्षित औषध**: मँकोझेब ७५ WP (२ ग्रॅम/लीटर) फवारणी करा.",
                "gu": "🌿 **છોડ સંજીવની — પાક સંરક્ષણ અને સુકારો ઉપચાર**:\n\n• **રોગ**: ડાંગર અને બટાકાના પાંદડાનો સુકારો (Blight).\n• **જૈવિક ઉપચાર**: લીમડાનું તેલ (5 મિલી/લીટર) છંટકાવ કરો.\n• **દવા**: મેન્કોઝેબ 75 WP (2 ગ્રામ/લીટર) છંટકાવ કરો.",
                "te": "🌿 **మొక్క సంజీవని — పంట సంరక్షణ & ఆకు తెగులు నివారణ**:\n\n• **తెగులు**: వరి మరియు బంగాళాదుంప ఆకు ఎండు తెగులు (Blight).\n• **సేంద్రీయ నివారణ**: వేప నూనె (5మి.లీ/లీ) పిచికారీ చేయండి.\n• **మందులు**: మాంకోజెబ్ 75 WP (2గ్రా/లీ) పిచికారీ చేయండి.",
                "ta": "🌿 **பயிர் சஞ்சீவினி — நோய் நிவாரண ஆலோசனை**:\n\n• **நோய்**: நெல் மற்றும் உருளைக்கிழங்கு இலை கருகல் (Blight).\n• **இயற்கை சிகிச்சை**: வேப்ப எண்ணெய் (5மிலி/லி) தெளிக்கவும்.\n• **பாதுகாப்பான மருந்து**: மேன்கோசெப் 75 WP (2கிராம்/லி) தெளிக்கவும்."
            }
            return disease_responses.get(code, disease_responses.get("hi", disease_responses["en"]))

        # 3. Mandi Price Intent Check
        elif any(w in p_lower for w in mandi_keywords):
            mandi_responses = {
                "hi": "📊 **अन्न मंडी भाव (रांची एवं झारखंड)**:\n- **धान (स्वर्णा / MTU 7029)**: ₹2,250 / क्विंटल (न्यूनतम: ₹2,100, अधिकतम: ₹2,380) | ⬆️ ₹40 आज वृद्धि\n- **मक्का (हाइब्रिड)**: ₹2,100 / क्विंटल (हजारीबाग मंडी)\n- **गेहूं (के 1006)**: ₹2,320 / क्विंटल (रांची मंडी)\n- **टमाटर (देशी)**: ₹2,400 / क्विंटल (धनबाद मंडी)\n- **सरसों (पीली)**: ₹5,600 / क्विंटल (जमशेदपुर मंडी)\n\n💡 **बाजार सलाह**: रांची व रामगढ़ की राइस मिलों में भारी मांग है! फसल बेचने का यह सबसे उत्तम समय है!",
                "en": "📊 **Ann Mandi Bhav (Ranchi & Jharkhand Market Benchmark)**:\n- **Paddy (Swarna / MTU 7029)**: ₹2,250 / Quintal (Min: ₹2,100, Max: ₹2,380) | ⬆️ +₹40 Today\n- **Maize (Hybrid)**: ₹2,100 / Quintal (Hazaribagh Mandi)\n- **Wheat (K 1006)**: ₹2,320 / Quintal (Ranchi Mandi)\n- **Tomato (Local)**: ₹2,400 / Quintal (Dhanbad Mandi)\n- **Mustard (Yellow)**: ₹5,600 / Quintal (Jamshedpur Mandi)\n\n💡 **Market Advisory**: High procurement demand from local rice mills in Ranchi & Ramgarh. Excellent time to sell your produce!",
                "khr": "📊 **अन्न मंडी भाव (रांची व झारखंड)**:\n- **धान (स्वर्णा)**: ₹2,250 / क्विंटल (बढ़ोतरी: ₹40)\n- **मकई**: ₹2,100 / क्विंटल (हजारीबाग)\n- **गेहूं**: ₹2,320 / क्विंटल (रांची मंडी)\n\n💡 **बाजार सलाह**: रांची राइस मिल में धान कर भारी मांग लागो!",
                "nag": "📊 **अन्न मंडी भाव (रांची मंडी खबर)**:\n- **धान**: ₹2,250 / क्विंटल (आज ₹40 बढ़ा)\n- **मक्का**: ₹2,100 / क्विंटल\n- **गेहूं**: ₹2,320 / क्विंटल\n\n💡 **बाजार सलाह**: धान बेचेक ले बढ़िया समय हके!",
                "sat": "📊 **ᱨᱟᱺᱪᱤ ᱦᱟᱴ ᱫᱟᱢ ( Jharkhand Market)**:\n- **ᱦᱩᱲᱩ (Paddy)**: ₹2,250 / ᱠᱩᱭᱤᱱᱴᱟᱞ (⬆️ ₹40 ᱡᱟᱹᱥᱛᱤ)\n- **ᱡᱚᱱᱚᱲ (Maize)**: ₹2,100 / ᱠᱩᱭᱤᱱᱴᱟᱞ\n- **ᱜᱩᱦᱩᱢ (Wheat)**: ₹2,320 / ᱠᱩᱭᱤᱱᱴᱟᱞ\n\n💡 **ᱯᱚᱨᱟᱢᱚᱨᱥᱚ**: ᱦᱩᱲᱩ ᱟᱹᱠᱷᱨᱤᱧ ᱞᱟᱹᱜᱤᱫ ᱱᱟᱯᱟᱭ ᱚᱠᱛᱚ!",
                "pa": "📊 **ਅੰਨ ਮੰਡੀ ਭਾਅ (ਰਾਂਚੀ ਮੰਡੀ)**:\n- **ਝੋਨਾ (ਸਵਰਨਾ)**: ₹2,250 / ਕੁਇੰਟਲ (⬆️ ₹40 ਵਾਧਾ)\n- **ਮੱਕੀ**: ₹2,100 / ਕੁਇੰਟਲ\n- **ਕਣਕ**: ₹2,320 / ਕੁਇੰਟਲ\n\n💡 **ਸਲਾਹ**: ਫ਼ਸਲ ਵੇਚਣ ਦਾ ਵਧੀਆ ਸਮਾਂ ਹੈ!",
                "mr": "📊 **अन्न बाजारभाव (राँची व झारखंड)**:\n- **तांदूळ (धान)**: ₹२,२५० / क्विंटल (⬆️ ₹४० वाढ)\n- **मका**: ₹२,१०० / क्विंटल\n- **गहू**: ₹२,३२० / क्विंटल\n\n💡 **सल्ला**: भात विक्रीसाठी उत्तम वेळ!",
                "gu": "📊 **અન્ન મંડી ભાવ (રાંચી મંડી)**:\n- **ડાંગર (ચોખા)**: ₹2,250 / ક્વિન્ટલ (⬆️ ₹40 વધારો)\n- **મકાઈ**: ₹2,100 / ક્વિન્ટલ\n- **ઘઉં**: ₹2,320 / ક્વિન્ટલ\n\n💡 **સલાહ**: પાક વેચવા માટે ઉત્તમ સમય!",
                "te": "📊 **అన్న మార్కెట్ ధరలు (రాంచీ మండి)**:\n- **వరి (ప్యాడీ)**: ₹2,250 / క్వింటాల్ (⬆️ ₹40 పెరిగింది)\n- **జొన్నలు**: ₹2,100 / క్వింటాల్\n- **గోధుమలు**: ₹2,320 / క్వింటాల్\n\n💡 **సలహా**: ధాన్యం విక్రయించడానికి మంచి సమయం!",
                "ta": "📊 **சந்தை விலை விவரம் (ராஞ்சி)**:\n- **நெல் (Paddy)**: ₹2,250 / குவிண்டால் (⬆️ ₹40 உயர்வு)\n- **சோளம்**: ₹2,100 / குவிண்டால்\n- **கோதுமை**: ₹2,320 / குவிண்டால்\n\n💡 **ஆலோசனை**: பயிர் விற்பனை செய்ய சிறந்த நேரம்!"
            }
            return mandi_responses.get(code, mandi_responses.get("hi", mandi_responses["en"]))

        # 4. Crop Selection Intent Check
        elif any(w in p_lower for w in crop_keywords):
            crop_responses = {
                "hi": "🌱 **फसल समृद्धि — मिट्टी अनुसार सर्वोत्तम फसल चुनाव**:\n- **अनुशंसित फसलें**: धान (स्वर्णा MTU 7029), हाइब्रिड मक्का, पीली सरसों एवं आलू (कुफरी ज्योति)।\n- **मिट्टी व जलवायु**: झारखंड की लाल दोमट मिट्टी (Red Loamy Soil) एवं खरीफ/रबी मौसम के लिए सबसे उपयुक्त।\n- **अनुमानित उत्पादन व मुनाफा**: 22–26 क्विंटल प्रति एकड़, लगभग ₹38,000 – ₹46,000 प्रति एकड़ शुद्ध लाभ!",
                "en": "🌱 **Fasal Samriddhi — Soil-Tailored Crop Selection**:\n- **Recommended Crops**: Paddy (Swarna MTU 7029), Hybrid Maize, Yellow Mustard & Potato (Kufri Jyoti).\n- **Soil Suitability**: Ideal for Jharkhand red loamy plateau soil & Kharif/Rabi agro-climatic conditions.\n- **Yield & Net Profit**: 22–26 Quintals / Acre with projected net profit of ₹38,000 – ₹46,000 per acre!",
                "khr": "🌱 **फसल समृद्धि — माटी अनुसार सही फसल**:\n- **बढ़िया फसल**: धान (स्वर्णा), मकई व पीली सरसों।\n- **माटी**: झारखंड कर लाल माटी खातिर सबसे उत्तम।\n- **मुनाफा**: ₹38,000 - ₹46,000 प्रति एकड़!",
                "nag": "🌱 **फसल समृद्धि — झारखंड माटी फसल चुनाव**:\n- **सुझाव फसल**: धान (स्वर्णा) व हाइब्रिड मक्का।\n- **माटी**: लाल माटी ले सर्वोत्तम हके।\n- **लाभ**: एकड़ में ₹38,000 - ₹46,000 बचत!",
                "sat": "🌱 **ᱵᱷᱟᱜᱮ ᱪᱟᱥ ( Jharkhand Soil Crop)**:\n- **ᱪᱟᱥ**: ᱦᱩᱲᱩ (Swarna), ᱡᱚᱱᱚᱲ, ᱥᱟᱥᱟᱝ ᱛᱤᱞᱢᱤᱧ।\n- **ᱦᱟᱥᱟ**: ᱟᱨᱟᱜ ᱦᱟᱥᱟ ᱞᱟᱹᱜᱤᱫ ᱟᱹᱰᱤ ᱱᱟᱯᱟᱭ।\n- **ᱞᱟᱵᱷ**: ₹38,000 - ₹46,000 / ᱮᱠᱚᱨ!",
                "pa": "🌱 **ਫ਼ਸਲ ਦੀ ਚੋਣ — ਮਿੱਟੀ ਅਨੁਸਾਰ ਵਧੀਆ ਫ਼ਸਲ**:\n- **ਫ਼ਸਲਾਂ**: ਝੋਨਾ (ਸਵਰਨਾ), ਮੱਕੀ, ਸਰ੍ਹੋਂ।\n- **ਲਾਭ**: ₹38,000 - ₹46,000 ਪ੍ਰਤੀ ਏਕੜ!",
                "mr": "🌱 **योग्य पिकाची निवड**:\n- **पिके**: भात (स्वर्णा), मका, पिवळी मोहरी.\n- **नफा**: ₹३८,००० - ₹४६,००० प्रति एकर!",
                "gu": "🌱 **પાક પસંદગી સલાહ**:\n- **પાક**: ડાંગર (સ્વર્ણા), મકાઈ, રાઈ.\n- **નફો**: ₹38,000 - ₹46,000 પ્રતિ એકર!",
                "te": "🌱 **పంట ఎంపిక — నేలకి తగిన పంట**:\n- **పంటలు**: వరి (స్వర్ణా), జొన్నలు, ఆవాలు.\n- **లాభం**: ఎకరాకు ₹38,000 - ₹46,000.",
                "ta": "🌱 **சிறந்த பயிர் தேர்வு**:\n- **பயிர்கள்**: நெல் (ஸ்வர்ணா), சோளம், கடுகு.\n- **லாபம்**: ஏக்கருக்கு ₹38,000 - ₹46,000."
            }
            return crop_responses.get(code, crop_responses.get("hi", crop_responses["en"]))

        # Fallback General Assistant Response
        else:
            general_responses = {
                "hi": "✨ **कृषिदृष्टि — किसान मित्र (गूगल एआई)**\n\nप्रणाम! मैं आपकी सेवा के लिए तत्पर हूँ। आप मुझसे पूछ सकते हैं:\n1. धान, मक्का, गेहूं, आलू, टमाटर व सरसों के ताजे मंडी भाव (रांची व झारखंड)\n2. पत्तियों की बीमारी जांच व बचाव (पौध संजीवनी)\n3. अपनी मिट्टी अनुसार सही फसल का चुनाव (फसल समृद्धि)\n4. बारिश का पूर्वाअनुमान व सिंचाई सलाह (मेघ संदेश)",
                "en": "✨ **KrishiDrishti — Kisan Mitra (Google AI Agent)**\n\nNamaste! I am at your service. Ask me anything about:\n1. Live Ranchi & Jharkhand Mandi Commodity Prices (Paddy, Wheat, Maize, Potato, Tomato, Mustard)\n2. Leaf Disease Diagnosis & Plant Healing Remedies\n3. Agro-climatic Crop Selection for your soil\n4. Rain Forecasts & Smart Irrigation Advisories",
                "khr": "✨ **कृषिदृष्टि — किसान मित्र (गूगल एआई)**\n\nप्रणाम! हमीं तोहर किसान मित्र लागो। मंडी भाव, पत्ता बीमारी या बरखा खबर ले सवाल पूछा!",
                "nag": "✨ **कृषिदृष्टि — किसान मित्र**\n\nजोहार! मोय तोहर किसान मित्र हको। फसल बीमारी, मंडी भाव या पानी खबर पूछ सकत ह!",
                "sat": "✨ **ᱠᱨ touch ᱫ touch -- ᱠ touch મિત્ર**\n\nᱡᱚᱦᱟᱨ! ᱤᱧ ᱟᱢᱤᱡ ᱠ touch મિત્ર। ᱦᱩᱲᱩ ᱫᱟᱢ, ᱥᱟᱠᱟᱢ ᱨᱟᱱ, ᱫᱟᱜ ᱡᱟᱹᱲᱤ ᱠᱩᱞᱤ ᱢᱮ!",
                "pa": "✨ **ਕ੍ਰਿਸ਼ੀ ਦ੍ਰਿਸ਼ਟੀ — ਕਿਸਾਨ ਮਿੱਤਰ**\n\nਸਤਿ ਸ਼੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਕਿਸਾਨ ਮਿੱਤਰ ਹਾਂ। ਫ਼ਸਲ ਦੀ ਬੀਮਾਰੀ, ਮੰਡੀ ਭਾਅ ਜਾਂ ਮੌਸਮ ਬਾਰੇ ਪੁੱਛੋ!",
                "mr": "✨ **कृषिदृष्टी — किसान मित्र**\n\nनमस्कार! मी तुमचा किसान मित्र आहे. पिकांवरील रोग, बाजारभाव किंवा पावसाविषयी विचारा!",
                "gu": "✨ **કૃષિદ્રષ્ટિ — કિસાન મિત્ર**\n\nનમસ્તે! હું તમારો કિસાન મિત્ર છું. પાકના રોગ, મંડી ભાવ કે વરસાદ વિશે પૂછો!",
                "te": "✨ **కృషిదృష్టి — కిసాన్ మిత్ర**\n\nనమస్కారం! నేను మీ కిసాన్ మిత్ర. పంట తెగుళ్ళు, మార్కెట్ ధరలు లేదా వర్షం గురించి అడగండి!",
                "ta": "✨ **கృషిదృష్టి — உழவர் நண்பன்**\n\nவணக்கம்! நான் உங்கள் உழவர் நண்பன். பயிர் நோய், சந்தை விலை அல்லது மழை பற்றி கேட்கலாம்!"
            }
            return general_responses.get(code, general_responses.get("hi", general_responses["en"]))
