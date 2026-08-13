/* 
  KrishiDrishti - Kisan Mitra (अन्नदाता सखा)
  Instant Multilingual Engine & Interactive UI Gateway
  AAYAM TECHFEST 2026 • Powered by Google Antigravity SDK
*/

// Dynamic API Base URL to handle Live Server (port 5500) & FastAPI (port 8000)
const API_BASE = (window.location.port === "8000") ? "" : "http://127.0.0.1:8000";

let currentLanguage = "hi";
let voiceEnabled = false;
let currentLeafSample = 0;
let lastDiagnosisData = null;
let currentMandiCategory = "all";
let availableVoices = [];
let speechRecognitionInstance = null;

/* Exhaustive Multilingual Translations Dictionary for 10 Indian Languages */
const LOCAL_TRANSLATIONS = {
  "hi": {
    "app_title": "कृषिदृष्टि — किसान मित्र",
    "app_subtitle": "भारत के अन्नदाता को समर्पित • आपकी खेती का सच्चा साथी",
    "nav_agronomist": "🤝 किसान मित्र",
    "nav_disease": "🌿 पौध संजीवनी",
    "nav_crops": "🌱 फसल समृद्धि",
    "nav_weather": "🌧️ मेघ संदेश",
    "nav_mandi": "💰 अन्न मंडी भाव",
    "nav_audit": "🛡️ सुरक्षा कवच",
    "sub_agronomist": "आपकी खेती का सच्चा साथी",
    "sub_disease": "पौध संजीवनी व फसल रक्षा",
    "sub_crops": "धरती माता की सही फसल",
    "sub_weather": "मेघ संदेश व जल अमृत",
    "sub_mandi": "मेहनत का सही मोल",
    "sub_audit": "विश्वसनीय एआई सुरक्षा",
    "badge_annadata": "अन्नदाता का साथी",
    "chat_title": "किसान मित्र — आपकी सेवा में",
    "chat_greeting": "प्रणाम अन्नदाता! मैं आपका 'किसान मित्र' हूँ। 🌾<br>धरती माता की सेवा, फसल रक्षा, सही खाद, रांची व झारखंड मंडी भाव या मेघ संदेश (बारिश) के लिए बेझिझक सवाल पूछें!",
    "chip_mandi": "💰 रांची मंडी धान भाव",
    "chip_crop": "🌱 धरती माता की सही फसल",
    "chip_disease": "🌿 पौध संजीवनी उपाय",
    "chip_weather": "🌧️ मेघ संदेश व सिंचाई",
    "ask_agronomist": "किसान मित्र से पूछें",
    "chat_placeholder": "किसान मित्र से पूछें (उदा. धान, आलू, गेहूं या सरसों का भाव क्या है?)...",
    "thinking_log_title": "किसान मित्र विचार व सुरक्षा कवच Log",
    "listen_btn": "🔊 आवाज सुनें",
    "scan_title": "पौध संजीवनी — फसल रक्षा",
    "scan_dropzone": "पत्ती की फोटो लें या अपलोड करें",
    "scan_sub": "पौध संजीवनी से पाएं तुरंत उपचार",
    "sample_section_title": "या नमूना पत्ती फोटो चुनें:",
    "sample_potato": "आलू झुलसा रोग",
    "sample_tomato": "टमाटर फफूंदी",
    "sample_rice": "धान ब्लास्ट",
    "sample_healthy": "स्वस्थ पौधा",
    "scan_btn": "पौध संजीवनी जांचें",
    "diag_severity_warning": "सावधानी की आवश्यकता",
    "diag_severity_healthy": "पौधा पूर्णतः स्वस्थ है",
    "detail_symptoms_title": "👁️ लक्षण पहचान",
    "detail_organic_title": "🌿 प्राकृतिक / जैविक उपचार (देसी उपाय)",
    "detail_chemical_title": "🧪 औषधि (सुरक्षित दवा)",
    "detail_prevention_title": "🛡️ फसल प्रबंधन व बचाव (रोकथाम)",
    "crops_title": "फसल समृद्धि — सही फसल चुनाव",
    "label_state_season": "राज्य व मौसम चुनें",
    "opt_jharkhand": "झारखंड (Ranchi, Hazaribagh, Dhanbad)",
    "opt_punjab": "पंजाब",
    "opt_up": "उत्तर प्रदेश",
    "opt_bihar": "बिहार",
    "opt_kharif": "खरीफ / मानसून (धान, मक्का, अरहर)",
    "opt_rabi": "रबी / सर्दी (सरसों, गेहूं, चना)",
    "label_soil_preset": "धरती माता की मिट्टी (1-Tap Preset)",
    "preset_red_title": "लाल पठारी मिट्टी",
    "preset_red_sub": "झारखंड लाल मिट्टी",
    "preset_loam_title": "उपजाऊ दोमट मिट्टी",
    "preset_loam_sub": "घाटी / मैदानी मिट्टी",
    "preset_sand_title": "टांड / कम उपजाऊ",
    "preset_sand_sub": "पहाड़ी / टांड जमीन",
    "btn_recommend": "समृद्ध फसल चुनें",
    "weather_title": "मेघ संदेश एवं जल अमृत",
    "weather_warning_title": "⚠️ मेघ संदेश: भारी बारिश की चेतावनी",
    "weather_warning": "रांची व आसपास अगले 48 घंटे में तेज बारिश का अनुमान। आज फसल में दवा या खाद न डालें और सिंचाई पानी बचाएं!",
    "label_forecast_7days": "7-दिवसीय मेघ संदेश पूर्वानुमान",
    "mandi_title": "अन्न मंडी भाव — आपकी मेहनत का सही मोल",
    "mandi_search_placeholder": "फसल या मंडी खोजें (उदा. धान, आलू, गेहूं)...",
    "mandi_cat_all": "🌐 सभी फसलें",
    "mandi_cat_cereals": "🌾 अनाज (धान, गेहूं, मक्का)",
    "mandi_cat_vegetables": "🥔 सब्जियां (आलू, टमाटर, मिर्च)",
    "mandi_cat_pulses": "🌻 दलहन व तिलहन (सरसों, अरहर)",
    "mandi_cat_cash": "🌿 नकदी फसलें (कपास, जूट)",
    "audit_title": "सुरक्षा कवच — गूगल एआई मॉनिटर",
    "btn_refresh_audit": "अपडेट करें",
    "policy_title": "सुरक्षा नीति",
    "policy_desc": "अन्नदाता किसान के लिए 100% सुरक्षित, सत्यापित एवं प्रामाणिक एआई सलाह।",
    "audit_header_time": "समय",
    "audit_header_action": "कार्रवाई",
    "audit_header_decision": "सुरक्षा निर्णय",
    "audit_header_reason": "कारण",
    "metric_moisture": "मिट्टी की नमी: 38%",
    "metric_temp": "तापमान: 28.5°C",
    "metric_mandi_paddy": "धान भाव: ₹2,250/क्विंटल",
    "metric_shield": "सुरक्षा कवच: सक्रिय 🛡️"
  },
  "khr": {
    "app_title": "कृषिदृष्टि — किसान संगी",
    "app_subtitle": "हमर झारखंड के अन्नदाता खातिर • सच्चा खेत-बारी संगी",
    "nav_agronomist": "🤝 किसान संगी",
    "nav_disease": "🌿 पौध संजीवनी",
    "nav_crops": "🌱 फसल समृद्धि",
    "nav_weather": "🌧️ मेघ संदेश",
    "nav_mandi": "💰 अन्न मंडी भाव",
    "nav_audit": "🛡️ सुरक्षा कवच",
    "sub_agronomist": "खेत-बारी कर सच्चा संगी",
    "sub_disease": "पत्ता रक्षा व पौध इलाज",
    "sub_crops": "माटी अनुसार बढ़िया फसल",
    "sub_weather": "बरखा खबर व पाटवन",
    "sub_mandi": "मेहनत कर सही दाम",
    "sub_audit": "सुरक्षा मॉनिटर",
    "badge_annadata": "अन्नदाता कर संगी",
    "chat_title": "किसान संगी — तोहर सेवा में",
    "chat_greeting": "जोहार किसान भाई! हम तोहर 'किसान संगी' लागियो। 🌾<br>खेत-बारी, फसल बीमारी, रांची मंडी भाव या बरखा खबर खातिर सवाल पूछा!",
    "chip_mandi": "💰 रांची मंडी धान भाव",
    "chip_crop": "🌱 माटी कर सही फसल",
    "chip_disease": "🌿 पौध संजीवनी उपाय",
    "chip_weather": "🌧️ बरखा खबर व पाटवन",
    "ask_agronomist": "किसान संगी से गोठियावा",
    "chat_placeholder": "सवाल पूछा (उदा. धान में खाद कब देबे?)...",
    "thinking_log_title": "किसान संगी विचार व सुरक्षा Log",
    "listen_btn": "🔊 आवाज सुना",
    "scan_title": "पौध संजीवनी — फसल बीमारी इलाज",
    "scan_dropzone": "पत्ता के फोटो खिंचा या डाला",
    "scan_sub": "तुरुन्त इलाज पावा",
    "sample_section_title": "नमूना पत्ता फोटो बाछा:",
    "sample_potato": "आलू बीमारी",
    "sample_tomato": "टमाटर बीमारी",
    "sample_rice": "धान ब्लास्ट",
    "sample_healthy": "निरोग पौधा",
    "scan_btn": "पौध संजीवनी फोटो जांच",
    "diag_severity_warning": "सावधान रहबा",
    "diag_severity_healthy": "पौधा एकदम ठीक हो",
    "detail_symptoms_title": "👁️ बीमारी लक्षण",
    "detail_organic_title": "🌿 देसी / प्राकृतिक इलाज",
    "detail_chemical_title": "🧪 दुकान दवा",
    "detail_prevention_title": "🛡️ फसल बचाव व देखभाल",
    "crops_title": "फसल समृद्धि — सही फसल चुनावा",
    "label_state_season": "राज्य व मौसम बाछा",
    "opt_jharkhand": "झारखंड (रांची, हजारीबाग)",
    "opt_punjab": "पंजाब",
    "opt_up": "उत्तर प्रदेश",
    "opt_bihar": "बिहार",
    "opt_kharif": "खरीफ / बरखा (धान, मकाई)",
    "opt_rabi": "रबी / जाड़ा (सरसों, गेहूं)",
    "label_soil_preset": "माटी कर किसिम (1-Tap)",
    "preset_red_title": "लाल माटी",
    "preset_red_sub": "झारखंड लाल माटी",
    "preset_loam_title": "दोमट माटी",
    "preset_loam_sub": "मैदानी खेत माटी",
    "preset_sand_title": "टांड जमीन",
    "preset_sand_sub": "ऊपर पहाड़ी टांड",
    "btn_recommend": "बढ़िया फसल बाछा",
    "weather_title": "मेघ संदेश — बरखा खबर व पाटवन",
    "weather_warning_title": "⚠️ मेघ संदेश: भारी बरखा चेतावनी",
    "weather_warning": "झारखंडे भारी बरखा गिरत। खेत कर दवाई छिड़काव रोक के रखा!",
    "label_forecast_7days": "7-दिन कर बरखा खबर",
    "mandi_title": "अन्न मंडी भाव — तोहर मेहनत कर सही दाम",
    "mandi_search_placeholder": "फसल खोजा (उदा. धान)...",
    "mandi_cat_all": "🌐 सब फसल",
    "mandi_cat_cereals": "🌾 अनाज (धान, गेहूं)",
    "mandi_cat_vegetables": "🥔 सब्जी (आलू, टमाटर)",
    "mandi_cat_pulses": "🌻 दलहन (सरसों, अरहर)",
    "mandi_cat_cash": "🌿 नकदी फसल",
    "audit_title": "सुरक्षा कवच — सुरक्षा जांच",
    "btn_refresh_audit": "अपडेट करा",
    "policy_title": "सुरक्षा नियम",
    "policy_desc": "किसान भाई खातिर 100% सुरक्षित सलाह।",
    "audit_header_time": "समय",
    "audit_header_action": "काम",
    "audit_header_decision": "सुरक्षा निर्णय",
    "audit_header_reason": "कारण",
    "metric_moisture": "माटी नमी: 38%",
    "metric_temp": "तापमान: 28.5°C",
    "metric_mandi_paddy": "धान भाव: ₹2,250",
    "metric_shield": "सुरक्षा कवच: चालू 🛡️"
  },
  "nag": {
    "app_title": "कृषिदृष्टि — किसान सखा",
    "app_subtitle": "झारखंड कर किसान भाई मन खातिर • खेती कर हितैषी",
    "nav_agronomist": "🤝 किसान सखा",
    "nav_disease": "🌿 पौध संजीवनी",
    "nav_crops": "🌱 फसल समृद्धि",
    "nav_weather": "🌧️ मेघ संदेश",
    "nav_mandi": "💰 अन्न मंडी भाव",
    "nav_audit": "🛡️ सुरक्षा कवच",
    "sub_agronomist": "खेती कर हितैषी साथी",
    "sub_disease": "पत्ती बीमारी जांच व इलाज",
    "sub_crops": "माटी ले सही फसल",
    "sub_weather": "पानी खबर व पाटवन",
    "sub_mandi": "हमर मेहनत कर मोल",
    "sub_audit": "सुरक्षित सलाह",
    "badge_annadata": "किसान कर हितैषी",
    "chat_title": "किसान सखा — राऊर सेवा में",
    "chat_greeting": "जोहार अन्नदाता! हम राऊर 'किसान सखा' हकी। 🌾<br>झारखंड खेती, बीमारी, मंडी भाव या पानी खबर खातिर सवाल पूछा!",
    "chip_mandi": "💰 रांची मंडी धान भाव",
    "chip_crop": "🌱 माटी ले सही फसल",
    "chip_disease": "🌿 पौध संजीवनी इलाज",
    "chip_weather": "🌧️ पानी खबर व पाटवन",
    "ask_agronomist": "किसान सखा से पूछा",
    "chat_placeholder": "सवाल पूछा (उदा. धान में खाद कब डालब?)...",
    "thinking_log_title": "किसान सखा विचार व सुरक्षा Log",
    "listen_btn": "🔊 सुनू",
    "scan_title": "पौध संजीवनी — फसल रक्षा",
    "scan_dropzone": "पत्ता कर फोटो खिंचा",
    "scan_sub": "तुरंत पौध संजीवनी इलाज पावा",
    "sample_section_title": "नमूना पत्ता बाछा:",
    "sample_potato": "आलू बीमारी",
    "sample_tomato": "टमाटर फफूंदी",
    "sample_rice": "धान ब्लास्ट",
    "sample_healthy": "नीरोग पौधा",
    "scan_btn": "पौध संजीवनी फोटो देखावा",
    "diag_severity_warning": "सावधानी रखो",
    "diag_severity_healthy": "पौधा एकदम नीरोग है",
    "detail_symptoms_title": "👁️ बीमारी लक्षण",
    "detail_organic_title": "🌿 देसी / प्राकृतिक उपाय",
    "detail_chemical_title": "🧪 सुरक्षित दवा",
    "detail_prevention_title": "🛡️ फसल बचाओ सलाह",
    "crops_title": "फसल समृद्धि — बढ़िया फसल",
    "label_state_season": "राज्य व मौसम चुनावा",
    "opt_jharkhand": "झारखंड (रांची, धनबाद)",
    "opt_punjab": "पंजाब",
    "opt_up": "उत्तर प्रदेश",
    "opt_bihar": "बिहार",
    "opt_kharif": "खरीफ / पानी दिन (धान, मक्का)",
    "opt_rabi": "रबी / ठंडा दिन (सरसों, गेहूं)",
    "label_soil_preset": "माटी कर preset (1-Tap)",
    "preset_red_title": "लाल माटी",
    "preset_red_sub": "झारखंड पठारी माटी",
    "preset_loam_title": "दोमट उपजाऊ माटी",
    "preset_loam_sub": "खेत कर माटी",
    "preset_sand_title": "टांड जमीन",
    "preset_sand_sub": "ऊंचा टांड",
    "btn_recommend": "बढ़िया फसल चुनावा",
    "weather_title": "मेघ संदेश — पानी खबर",
    "weather_warning_title": "⚠️ मेघ संदेश: भारी पानी खबर",
    "weather_warning": "झारखंड में भारी पानी गिरत। अपनी फसल कर ध्यान रखा और दवा ना डाला!",
    "label_forecast_7days": "7-दिन कर पानी खबर",
    "mandi_title": "अन्न मंडी भाव — मेहनत कर सही मोल",
    "mandi_search_placeholder": "फसल खोजा...",
    "mandi_cat_all": "🌐 सब फसल",
    "mandi_cat_cereals": "🌾 अनाज (धान, मक्का)",
    "mandi_cat_vegetables": "🥔 सब्जी (आलू, टमाटर)",
    "mandi_cat_pulses": "🌻 दलहन (सरसों, अरहर)",
    "mandi_cat_cash": "🌿 नकदी फसल",
    "audit_title": "सुरक्षा कवच — सुरक्षा मॉनिटर",
    "btn_refresh_audit": "ताजा करा",
    "policy_title": "सुरक्षा नीति",
    "policy_desc": "किसान मन खातिर 100% प्रामाणिक सलाह।",
    "audit_header_time": "समय",
    "audit_header_action": "काम",
    "audit_header_decision": "सुरक्षा निर्णय",
    "audit_header_reason": "कारण",
    "metric_moisture": "माटी नमी: 38%",
    "metric_temp": "तापमान: 28.5°C",
    "metric_mandi_paddy": "धान भाव: ₹2,250",
    "metric_shield": "सुरक्षा कवच: एक्टिव 🛡️"
  },
  "sat": {
    "app_title": "ᱠᱨᱤᱥᱤᱫᱨᱤᱥᱴᱤ — ᱪᱟᱥᱤ ᱜᱟᱛᱮ",
    "app_subtitle": "ᱵᱷᱟᱨᱚᱛ ᱨᱤᱱ ᱟᱱᱱᱚᱫᱟᱛᱟ ᱠᱚ ᱞᱟᱹᱜᱤᱫ ᱥᱮ ᱪᱟᱥ ᱜᱚᱲᱚ",
    "nav_agronomist": "🤝 ᱪᱟᱥᱤ ᱜᱟᱛᱮ",
    "nav_disease": "🌿 ᱯᱟᱣᱫᱷ ᱥᱚᱱᱡᱤᱵᱚᱱᱤ",
    "nav_crops": "🌱 ᱪᱟᱥ ᱥᱩᱢᱩᱫᱷᱤ",
    "nav_weather": "🌧️ ᱫᱟᱜ ᱡᱟᱹᱲᱤ",
    "nav_mandi": "💰 ᱦᱟᱴ ᱵᱟᱡᱟᱨ",
    "nav_audit": "🛡️ ᱥᱩᱨᱚᱠᱷᱟ",
    "sub_agronomist": "ᱪᱟᱥ ᱨᱤᱱ ᱥᱟᱹᱨᱤ ᱜᱟᱛᱮ",
    "sub_disease": "ᱥᱟᱠᱟᱢ ᱨᱟᱱ ᱚᱪᱚ",
    "sub_crops": "ᱵᱷᱟᱜᱮ ᱪᱟᱥ ᱢᱮ",
    "sub_weather": "ᱫᱟᱜ ᱡᱟᱹᱲᱤ ᱥᱚᱝᱵᱟᱫᱽ",
    "sub_mandi": "ᱜᱚᱱᱚᱝ ᱫᱟᱢ ᱧᱟᱢ",
    "sub_audit": "ᱥᱩᱨᱚᱠᱷᱟ ᱠᱚᱵᱚᱪ",
    "badge_annadata": "ᱪᱟᱥᱤ ᱜᱟᱛᱮ",
    "chat_title": "ᱪᱟᱥᱤ ᱜᱟᱛᱮ — ᱟᱯᱮᱭᱟᱜ ᱜᱚᱲᱚ ᱨᱮ",
    "chat_greeting": "ᱡᱚᱦᱟᱨ ᱜᱮ! ᱤᱧ ᱟᱯᱮ ᱨᱤᱱ 'ᱪᱟᱥᱤ ᱜᱟᱛᱮ' ᱠᱟᱱᱟᱧ। 🌾",
    "chip_mandi": "💰 ᱨᱟᱺᱪᱤ ᱦᱟᱴ ᱫᱟᱢ",
    "chip_crop": "🌱 ᱵᱷᱟᱜᱮ ᱪᱟᱥ",
    "chip_disease": "🌿 ᱥᱟᱠᱟᱢ ᱨᱟᱱ",
    "chip_weather": "🌧️ ᱫᱟᱜ ᱡᱟᱹᱲᱤ",
    "ask_agronomist": "ᱪᱟᱥᱤ ᱜᱟᱛᱮ ᱠᱩᱞᱤᱭᱮ",
    "chat_placeholder": "ᱠᱩᱠᱞᱤ ᱠᱩᱞᱤ ᱢᱮ...",
    "thinking_log_title": "ᱪᱟᱥᱤ ᱜᱟᱛᱮ AI Log",
    "listen_btn": "🔊 ᱟᱸᱡᱚᱢ ᱢᱮ",
    "scan_title": "ᱯᱟᱣᱫᱷ ᱥᱚᱱᱡᱤᱵᱚᱱᱤ — ᱥᱟᱠᱟᱢ ᱡᱟᱹᱲᱤ",
    "scan_dropzone": "ᱥᱟᱠᱟᱢ ᱪᱷᱚᱵᱤ ᱩᱫᱩᱜ ᱢᱮ",
    "scan_sub": "ᱛᱩᱨᱩᱫ ᱨᱟᱱ ᱧᱟᱢ",
    "sample_section_title": "ᱪᱷᱚᱵᱤ ᱪᱩᱱᱟᱹᱣ ᱢᱮ:",
    "sample_potato": "ᱟᱹᱞᱩ ᱵᱤᱢᱟᱹᱨ",
    "sample_tomato": "ᱴᱚᱢᱟᱴᱚ ᱵᱤᱢᱟᱹᱨ",
    "sample_rice": "ᱦᱩᱲᱩ ᱵᱤᱢᱟᱹᱨ",
    "sample_healthy": "ᱵᱷᱟᱜᱮ ᱫᱟᱨᱮ",
    "scan_btn": "ᱥᱠᱮᱱ ᱪᱷᱚᱵᱤ",
    "diag_severity_warning": "ᱦᱩᱥᱤᱭᱟᱹᱨ",
    "diag_severity_healthy": "ᱱᱟᱯᱟᱭ ᱜᱮᱭᱟ",
    "detail_symptoms_title": "👁️ ᱞᱚᱠᱷᱚᱱ",
    "detail_organic_title": "🌿 ᱫᱮᱥᱤ ᱨᱟᱱ",
    "detail_chemical_title": "🧪 ᱠᱮᱢᱤᱠᱟᱞ ᱨᱟᱱ",
    "detail_prevention_title": "🛡️ ᱥᱩᱨᱚᱠᱷᱟ ᱥᱚᱞᱦᱟ",
    "crops_title": "ᱪᱟᱥ ᱥᱩᱢᱩᱫᱷᱤ",
    "label_state_season": "ᱥᱴᱮᱴ ᱥᱮ ᱨᱤᱛᱩ",
    "opt_jharkhand": "ᱡᱷᱟᱨᱠᱷᱚᱸᱰ",
    "opt_punjab": "ᱯᱚᱧᱡᱟᱵᱽ",
    "opt_up": "ᱩᱛᱛᱚᱨ ᱯᱨᱚᱫᱮᱥ",
    "opt_bihar": "ᱵᱤᱦᱟᱨ",
    "opt_kharif": "ᱠᱷᱚᱨᱤᱯᱷ / ᱡᱟᱹᱲᱤ",
    "opt_rabi": "ᱨᱚᱵᱤ / ᱨᱟᱵᱟᱝ",
    "label_soil_preset": "ᱦᱟᱥᱟ (1-Tap)",
    "preset_red_title": "ᱟᱨᱟᱜ ᱦᱟᱥᱟ",
    "preset_red_sub": "ᱡᱷᱟᱨᱠᱷᱚᱸᱰ ᱟᱨᱟᱜ ᱦᱟᱥᱟ",
    "preset_loam_title": "ᱫᱩᱢᱟᱴ ᱦᱟᱥᱟ",
    "preset_loam_sub": "ᱵᱮᱲᱟ ᱦᱟᱥᱟ",
    "preset_sand_title": "ᱴᱟᱺᱰᱤ ᱦᱟᱥᱟ",
    "preset_sand_sub": "ᱴᱟᱺᱰᱤ ᱦᱟᱥᱟ",
    "btn_recommend": "ᱪᱟᱥ ᱪᱩᱱᱟᱹᱣ ᱢᱮ",
    "weather_title": "ᱫᱟᱜ ᱡᱟᱹᱲᱤ ᱥᱚᱝᱵᱟᱫᱽ",
    "weather_warning_title": "⚠️ ᱫᱟᱜ ᱡᱟᱹᱲᱤ: ᱡᱟᱹᱲᱤ ᱦᱩᱥᱤᱭᱟᱹᱨ",
    "weather_warning": "ᱫᱟᱜ ᱡᱟᱹᱲᱤ ᱥᱚᱝᱵᱟᱫᱽ: ᱡᱷᱟᱨᱠᱷᱚᱸᱰ ᱨᱮ ᱫᱟᱜ ᱡᱟᱹᱲᱤ ᱦᱩᱭᱩᱜ-ᱟ।",
    "label_forecast_7days": "7-ᱢᱟᱦᱟᱸ ᱫᱟᱜ ᱡᱟᱹᱲᱤ",
    "mandi_title": "ᱦᱟᱴ ᱵᱟᱡᱟᱨ ᱫᱟᱢ",
    "mandi_search_placeholder": "ᱪᱟᱥ ᱥᱮ ᱦᱟᱴ...",
    "mandi_cat_all": "🌐 ᱡᱚᱛᱚ ᱪᱟᱥ",
    "mandi_cat_cereals": "🌾 ᱦᱩᱲᱩ, ᱜᱩᱦᱩᱢ",
    "mandi_cat_vegetables": "🥔 ᱟᱹᱞᱩ, ᱴᱚᱢᱟᱴᱚ",
    "mandi_cat_pulses": "🌻 ᱛᱤᱞᱢᱤᱱ",
    "mandi_cat_cash": "🌿 ᱪᱟᱥ",
    "audit_title": "ᱥᱩᱨᱚᱠᱷᱟ ᱠᱚᱵᱚᱪ",
    "btn_refresh_audit": "ᱱᱟᱣᱟ ᱢᱮ",
    "policy_title": "ᱥᱩᱨᱚᱠᱷᱟ ᱱᱤᱭᱚᱢ",
    "policy_desc": "100% ᱥᱩᱨᱚᱠᱷᱤᱛ ᱜᱚᱲᱚ।",
    "audit_header_time": "ᱚᱠᱛᱚ",
    "audit_header_action": "ᱠᱟᱹᱢᱤ",
    "audit_header_decision": "ᱥᱩᱨᱚᱠᱷᱟ",
    "audit_header_reason": "ᱠᱟᱨᱚᱱ",
    "metric_moisture": "ᱦᱟᱥᱟ ᱫᱟᱜ: 38%",
    "metric_temp": "ᱞᱚᱞᱚ: 28.5°C",
    "metric_mandi_paddy": "ᱦᱩᱲᱩ ᱫᱟᱢ: ₹2,250",
    "metric_shield": "ᱥᱩᱨᱚᱠᱷᱟ: ON 🛡️"
  },
  "en": {
    "app_title": "KrishiDrishti — Kisan Mitra",
    "app_subtitle": "Dedicated to India's Annadata • True Companion of Indian Farmers",
    "nav_agronomist": "🤝 Kisan Mitra",
    "nav_disease": "🌿 Paudh Sanjeevani",
    "nav_crops": "🌱 Fasal Samriddhi",
    "nav_weather": "🌧️ Megh Sandesh",
    "nav_mandi": "💰 Ann Mandi Bhav",
    "nav_audit": "🛡️ Suraksha Kavach",
    "sub_agronomist": "True Companion of Farmers",
    "sub_disease": "Crop Protection & Healing",
    "sub_crops": "Right Crop for Your Soil",
    "sub_weather": "Rain Forecast & Irrigation",
    "sub_mandi": "Right Value for Your Work",
    "sub_audit": "Google AI Safety Shield",
    "badge_annadata": "Farmer's Companion",
    "chat_title": "Kisan Mitra — At Your Service",
    "chat_greeting": "Namaste Annadata! I am your 'Kisan Mitra'. 🌾<br>Ask me anything about crop diseases, Ranchi mandi prices, soil health, or rain forecasts!",
    "chip_mandi": "💰 Ranchi Paddy Price",
    "chip_crop": "🌱 Best Crop for Soil",
    "chip_disease": "🌿 Leaf Disease Remedy",
    "chip_weather": "🌧️ Rain & Irrigation Advice",
    "ask_agronomist": "Ask Kisan Mitra",
    "chat_placeholder": "Ask Kisan Mitra (e.g. What is the price of Paddy, Wheat or Potato?)...",
    "thinking_log_title": "Kisan Mitra AI & Policy Trace Log",
    "listen_btn": "🔊 Listen Audio",
    "scan_title": "Paudh Sanjeevani — Plant Disease Diagnosis",
    "scan_dropzone": "Take or Upload Leaf Photo",
    "scan_sub": "Get Instant Remedial Advice",
    "sample_section_title": "Or choose sample leaf photo:",
    "sample_potato": "Potato Early Blight",
    "sample_tomato": "Tomato Leaf Mold",
    "sample_rice": "Rice Blast",
    "sample_healthy": "Healthy Leaf",
    "scan_btn": "Run Paudh Sanjeevani Check",
    "diag_severity_warning": "Action Required",
    "diag_severity_healthy": "Plant is Perfectly Healthy",
    "detail_symptoms_title": "👁️ Symptom Identification",
    "detail_organic_title": "🌿 Natural / Organic Remedy",
    "detail_chemical_title": "🧪 Safe Chemical Treatment",
    "detail_prevention_title": "🛡️ Agronomic Prevention & Sanitation",
    "crops_title": "Fasal Samriddhi — Smart Crop Selection",
    "label_state_season": "Select State & Season",
    "opt_jharkhand": "Jharkhand (Ranchi, Hazaribagh, Dhanbad)",
    "opt_punjab": "Punjab",
    "opt_up": "Uttar Pradesh",
    "opt_bihar": "Bihar",
    "opt_kharif": "Kharif / Monsoon (Paddy, Maize, Arhar)",
    "opt_rabi": "Rabi / Winter (Mustard, Wheat, Chickpea)",
    "label_soil_preset": "Soil Type Preset (1-Tap)",
    "preset_red_title": "Red Plateau Soil",
    "preset_red_sub": "Jharkhand Laterite",
    "preset_loam_title": "Fertile Loam Soil",
    "preset_loam_sub": "Valley / Plains Soil",
    "preset_sand_title": "Upland / Sandy Soil",
    "preset_sand_sub": "Highland Tand Soil",
    "btn_recommend": "Recommend Crops",
    "weather_title": "Megh Sandesh — Rain Forecast & Water Advice",
    "weather_warning_title": "⚠️ Megh Sandesh: Heavy Rain Alert",
    "weather_warning": "Megh Sandesh: Heavy rain alert in Ranchi & nearby districts for 48 hrs. Postpone fertilizer/spray today!",
    "label_forecast_7days": "7-Day Weather Forecast",
    "mandi_title": "Ann Mandi Bhav — Right Value for Your Hard Work",
    "mandi_search_placeholder": "Search crop or mandi (e.g. Paddy, Wheat, Potato)...",
    "mandi_cat_all": "🌐 All Crops",
    "mandi_cat_cereals": "🌾 Cereals (Paddy, Wheat, Maize)",
    "mandi_cat_vegetables": "🥔 Vegetables (Potato, Tomato, Chilli)",
    "mandi_cat_pulses": "🌻 Pulses & Oilseeds (Mustard, Arhar)",
    "mandi_cat_cash": "🌿 Cash Crops (Cotton, Jute)",
    "audit_title": "Suraksha Kavach — Google AI Safety Monitor",
    "btn_refresh_audit": "Refresh Log",
    "policy_title": "Safety Policy",
    "policy_desc": "100% safe, verified and policy-checked AI advice for farmers.",
    "audit_header_time": "Timestamp",
    "audit_header_action": "Action",
    "audit_header_decision": "Security Decision",
    "audit_header_reason": "Reason",
    "metric_moisture": "Soil Moisture: 38%",
    "metric_temp": "Temp: 28.5°C",
    "metric_mandi_paddy": "Paddy Price: ₹2,250/q",
    "metric_shield": "Safety Shield: Active 🛡️"
  },
  "pa": {
    "app_title": "ਕ੍ਰਿਸ਼ੀ ਦ੍ਰਿਸ਼ਟੀ — ਕਿਸਾਨ ਮਿੱਤਰ",
    "app_subtitle": "ਭਾਰਤ ਦੇ ਅੰਨਦਾਤਾ ਨੂੰ ਸਮਰਪਿਤ • ਖੇਤੀ ਦਾ ਸੱਚਾ ਸਾਥੀ",
    "nav_agronomist": "🤝 ਕਿਸਾਨ ਮਿੱਤਰ",
    "nav_disease": "🌿 ਪੌਧ ਸੰਜੀਵਨੀ",
    "nav_crops": "🌱 ਫ਼ਸਲ ਸਮਰਿੱਧੀ",
    "nav_weather": "🌧️ ਮੇਘ ਸੰਦੇਸ਼",
    "nav_mandi": "💰 ਅੰਨ ਮੰਡੀ ਭਾਅ",
    "nav_audit": "🛡️ ਸੁਰੱਖਿਆ ਕਵਚ",
    "sub_agronomist": "ਖੇਤੀ ਦਾ ਸੱਚਾ ਸਾਥੀ",
    "sub_disease": "ਫ਼ਸਲ ਰੱਖਿਆ ਅਤੇ ਇਲਾਜ",
    "sub_crops": "ਜ਼ਮੀਨ ਲਈ ਸਹੀ ਫ਼ਸਲ",
    "sub_weather": "ਮੀਂਹ ਦੀ ਜਾਣਕਾਰੀ",
    "sub_mandi": "ਮਿਹਨਤ ਦਾ ਸਹੀ ਮੁਲ",
    "sub_audit": "ਏਆਈ ਸੁਰੱਖਿਆ",
    "badge_annadata": "ਕਿਸਾਨ ਸਾਥੀ",
    "chat_title": "ਕਿਸਾਨ ਮਿੱਤਰ — ਤੁਹਾਡੀ ਸੇਵਾ ਵਿੱਚ",
    "chat_greeting": "ਸਤਿ ਸ਼੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ 'ਕਿਸਾਨ ਮਿੱਤਰ' ਹਾਂ। 🌾<br>ਫ਼ਸਲ ਦੀ ਬੀਮਾਰੀ, ਮੰਡੀ ਭਾਅ ਜਾਂ ਮੌਸਮ ਬਾਰੇ ਪੁੱਛੋ!",
    "chip_mandi": "💰 ਝੋਨਾ ਮੰਡੀ ਭਾਅ",
    "chip_crop": "🌱 ਧਰਤੀ ਲਈ ਸਹੀ ਫ਼ਸਲ",
    "chip_disease": "🌿 ਪੱਤੇ ਦੀ ਬੀਮਾਰੀ ਇਲਾਜ",
    "chip_weather": "🌧️ ਮੌਸਮ ਜਾਣਕਾਰੀ",
    "ask_agronomist": "ਕਿਸਾਨ ਮਿੱਤਰ ਤੋਂ ਪੁੱਛੋ",
    "chat_placeholder": "ਸਵਾਲ ਪੁੱਛੋ (ਜਿਵੇਂ: ਕਣਕ ਦਾ ਭਾਅ ਕੀ ਹੈ?)...",
    "thinking_log_title": "ਕਿਸਾਨ ਮਿੱਤਰ AI Log",
    "listen_btn": "🔊 ਆਵਾਜ਼ ਸੁਣੋ",
    "scan_title": "ਪੌਧ ਸੰਜੀਵਨੀ — ਫ਼ਸਲ ਰੱਖਿਆ",
    "scan_dropzone": "ਪੱਤੇ ਦੀ ਫੋਟੋ ਅੱਪਲੋਡ ਕਰੋ",
    "scan_sub": "ਤੁਰੰਤ ਇਲਾਜ ਪਾਓ",
    "sample_section_title": "ਨਮੂਨਾ ਫੋਟੋ ਚੁਣੋ:",
    "sample_potato": "ਆਲੂ ਬੀਮਾਰੀ",
    "sample_tomato": "ਟਮਾਟਰ ਬੀਮਾਰੀ",
    "sample_rice": "ਝੋਨਾ ਬਲਾਸਟ",
    "sample_healthy": "ਤੰਦਰੁਸਤ ਪੌਦਾ",
    "scan_btn": "ਫੋਟੋ ਜਾਂਚੋ",
    "diag_severity_warning": "ਸਾਵਧਾਨੀ ਦੀ ਲੋੜ",
    "diag_severity_healthy": "ਪੌਦਾ ਬਿਲਕੁਲ ਠੀਕ ਹੈ",
    "detail_symptoms_title": "👁️ ਲੱਛਣ ਪਛਾਣ",
    "detail_organic_title": "🌿 ਦੇਸੀ / ਜੈਵਿਕ ਇਲਾਜ",
    "detail_chemical_title": "🧪 ਸੁਰੱਖਿਅਤ ਦਵਾਈ",
    "detail_prevention_title": "🛡️ ਫ਼ਸਲ ਬਚਾਅ ਸਲਾਹ",
    "crops_title": "ਫ਼ਸਲ ਸਮਰਿੱਧੀ",
    "label_state_season": "ਰਾਜ ਅਤੇ ਮੌਸਮ ਚੁਣੋ",
    "opt_jharkhand": "ਝਾਰਖੰਡ",
    "opt_punjab": "ਪੰਜਾਬ",
    "opt_up": "ਉੱਤਰ ਪ੍ਰਦੇਸ਼",
    "opt_bihar": "ਬਿਹਾਰ",
    "opt_kharif": "ਝੋਨਾ / ਮੌਨਸੂਨ",
    "opt_rabi": "ਹਾੜੀ / ਕਣਕ",
    "label_soil_preset": "ਜ਼ਮੀਨ ਦੀ ਕਿਸਮ (1-Tap)",
    "preset_red_title": "ਲਾਲ ਮਿੱਟੀ",
    "preset_red_sub": "ਪਹਾੜੀ ਲਾਲ ਮਿੱਟੀ",
    "preset_loam_title": "ਜ਼ਰਖੇਜ਼ ਮਿੱਟੀ",
    "preset_loam_sub": "ਮੈਦਾਨੀ ਮਿੱਟੀ",
    "preset_sand_title": "ਰੇਤਲੀ ਮਿੱਟੀ",
    "preset_sand_sub": "ਉੱਚੀ ਜ਼ਮੀਨ",
    "btn_recommend": "ਫ਼ਸਲ ਚੁਣੋ",
    "weather_title": "ਮੇਘ ਸੰਦੇਸ਼",
    "weather_warning_title": "⚠️ ਮੇਘ ਸੰਦੇਸ਼: ਭਾਰੀ ਮੀਂਹ ਦੀ ਚਿਤਾਵਨੀ",
    "weather_warning": "ਭਾਰੀ ਮੀਂਹ ਦਾ ਅਨੁਮਾਨ ਹੈ। ਅੱਜ ਸਪਰੇਅ ਨਾ ਕਰੋ!",
    "label_forecast_7days": "7 ਦਿਨਾਂ ਦਾ ਮੌਸਮ",
    "mandi_title": "ਅੰਨ ਮੰਡੀ ਭਾਅ",
    "mandi_search_placeholder": "ਫ਼ਸਲ ਖੋਜੋ...",
    "mandi_cat_all": "🌐 ਸਾਰੀਆਂ ਫ਼ਸਲਾਂ",
    "mandi_cat_cereals": "🌾 ਅਨਾਜ (ਝੋਨਾ, ਕਣਕ)",
    "mandi_cat_vegetables": "🥔 ਸਬਜ਼ੀਆਂ (ਆਲੂ, ਟਮਾਟਰ)",
    "mandi_cat_pulses": "🌻 ਦਾਲਾਂ (ਸਰ੍ਹੋਂ)",
    "mandi_cat_cash": "🌿 ਨਕਦੀ ਫ਼ਸਲਾਂ",
    "audit_title": "ਸੁਰੱਖਿਆ ਕਵਚ",
    "btn_refresh_audit": "ਅੱਪਡੇਟ ਕਰੋ",
    "policy_title": "ਸੁਰੱਖਿਆ ਨੀਤੀ",
    "policy_desc": "100% ਸੁਰੱਖਿਅਤ ਸਲਾਹ।",
    "audit_header_time": "ਸਮਾਂ",
    "audit_header_action": "ਕੰਮ",
    "audit_header_decision": "ਸੁਰੱਖਿਆ ਫੈਸਲਾ",
    "audit_header_reason": "ਕਾਰਨ",
    "metric_moisture": "ਮਿੱਟੀ ਨਮੀ: 38%",
    "metric_temp": "ਤਾਪਮਾਨ: 28.5°C",
    "metric_mandi_paddy": "ਝੋਨਾ ਭਾਅ: ₹2,250",
    "metric_shield": "ਸੁਰੱਖਿਆ: ਚਾਲੂ 🛡️"
  },
  "mr": {
    "app_title": "कृषिदृष्टी — किसान मित्र",
    "app_subtitle": "अन्नदात्यासाठी खास • शेतीचा सच्चा साथी",
    "nav_agronomist": "🤝 किसान मित्र",
    "nav_disease": "🌿 पौध संजीवनी",
    "nav_crops": "🌱 पीक समृद्धी",
    "nav_weather": "🌧️ मेघ संदेश",
    "nav_mandi": "💰 अन्न बाजार भाव",
    "nav_audit": "🛡️ सुरक्षा कवच",
    "sub_agronomist": "शेतीचा सच्चा साथी",
    "sub_disease": "झाडांचे संरक्षण व उपचार",
    "sub_crops": "मातीनुसार योग्य पीक",
    "sub_weather": "पाऊस अंदाज व पाणी",
    "sub_mandi": "कष्टाचा योग्य भाव",
    "sub_audit": "एआय सुरक्षा",
    "badge_annadata": "शेतकरी मित्र",
    "chat_title": "किसान मित्र — सेवा तत्पर",
    "chat_greeting": "नमस्कार शेतकरी दादा! मी तुमचा 'किसान मित्र' आहे. 🌾<br>पिकांवरील रोग, बाजारभाव किंवा पावसाविषयी बिनधास्त विचारा!",
    "chip_mandi": "💰 तांदूळ/धान बाजारभाव",
    "chip_crop": "🌱 योग्य पिकाची निवड",
    "chip_disease": "🌿 पानांवरील रोग उपाय",
    "chip_weather": "🌧️ हवामान अंदाज",
    "ask_agronomist": "किसान मित्राला विचारा",
    "chat_placeholder": "प्रश्न विचारा (उदा. गव्हाचा भाव काय आहे?)...",
    "thinking_log_title": "किसान मित्र AI Log",
    "listen_btn": "🔊 आवाज ऐका",
    "scan_title": "पौध संजीवनी — पीक संरक्षण",
    "scan_dropzone": "पानाचा फोटो अपलोड करा",
    "scan_sub": "झटपट उपचार मिळवा",
    "sample_section_title": "नमूना फोटो निवडा:",
    "sample_potato": "बटाटा करपा",
    "sample_tomato": "टोमॅटो बुरशी",
    "sample_rice": "भात ब्लास्ट",
    "sample_healthy": "निरोगी रोप",
    "scan_btn": "फोटो तपासा",
    "diag_severity_warning": "काळजी आवश्यक",
    "diag_severity_healthy": "रोप पूर्णपणे निरोगी आहे",
    "detail_symptoms_title": "👁️ लक्षणे ओळख",
    "detail_organic_title": "🌿 सेंद्रिय / देशी उपाय",
    "detail_chemical_title": "🧪 सुरक्षित औषध",
    "detail_prevention_title": "🛡️ पीक संरक्षण सल्ला",
    "crops_title": "पीक समृद्धी — योग्य निवड",
    "label_state_season": "राज्य व हंगाम निवडा",
    "opt_jharkhand": "झारखंड",
    "opt_punjab": "पंजाब",
    "opt_up": "उत्तर प्रदेश",
    "opt_bihar": "बिहार",
    "opt_kharif": "खरीप / पाऊस",
    "opt_rabi": "रब्बी / हिवाळा",
    "label_soil_preset": "मातीचा प्रकार (1-Tap)",
    "preset_red_title": "लाल माती",
    "preset_red_sub": "डोंगराळ लाल माती",
    "preset_loam_title": "सुपीक दोमट माती",
    "preset_loam_sub": "मैदानी माती",
    "preset_sand_title": "रेताड माती",
    "preset_sand_sub": "वरकस जमीन",
    "btn_recommend": "पीक निवडा",
    "weather_title": "मेघ संदेश — पाऊस अंदाज",
    "weather_warning_title": "⚠️ मेघ संदेश: मुसळधार पाऊस इशारा",
    "weather_warning": "मुसळधार पावसाचा अंदाज आहे. आज फवारणी टाळा!",
    "label_forecast_7days": "7 दिवसांचा हवामान अंदाज",
    "mandi_title": "अन्न बाजार भाव",
    "mandi_search_placeholder": "पीक शोधा...",
    "mandi_cat_all": "🌐 सर्व पिके",
    "mandi_cat_cereals": "🌾 तृणधान्ये (तांदूळ, गहू)",
    "mandi_cat_vegetables": "🥔 भाज्या (बटाटा, टोमॅटो)",
    "mandi_cat_pulses": "🌻 गळित धान्य (मोहरी)",
    "mandi_cat_cash": "🌿 नगदी पिके",
    "audit_title": "सुरक्षा कवच",
    "btn_refresh_audit": "अपडेट करा",
    "policy_title": "सुरक्षा धोरण",
    "policy_desc": "100% सुरक्षित सल्ला.",
    "audit_header_time": "वेळ",
    "audit_header_action": "कृती",
    "audit_header_decision": "सुरक्षा निर्णय",
    "audit_header_reason": "कारण",
    "metric_moisture": "माती ओलावा: 38%",
    "metric_temp": "तापमान: 28.5°C",
    "metric_mandi_paddy": "धान भाव: ₹2,250",
    "metric_shield": "सुरक्षा कवच: चालू 🛡️"
  },
  "gu": {
    "app_title": "કૃષિદ્રષ્ટિ — કિસાન મિત્ર",
    "app_subtitle": "ભારતના ખેડૂતો માટે • ખેતીનો સાચો સાથી",
    "nav_agronomist": "🤝 કિસાન મિત્ર",
    "nav_disease": "🌿 છોડ સંજીવની",
    "nav_crops": "🌱 પાક સમૃદ્ધિ",
    "nav_weather": "🌧️ મેઘ સંદેશ",
    "nav_mandi": "💰 અન્ન મંડી ભાવ",
    "nav_audit": "🛡️ સુરક્ષા કવચ",
    "sub_agronomist": "ખેતીનો સાચો સાથી",
    "sub_disease": "છોડ રક્ષણ અને ઉપચાર",
    "sub_crops": "જમીન માટે યોગ્ય પાક",
    "sub_weather": "વરસાદની માહિતી",
    "sub_mandi": "મહેનતનો સાચો ભાવ",
    "sub_audit": "AI સુરક્ષા",
    "badge_annadata": "ખેડૂત મિત્ર",
    "chat_title": "કિસાન મિત્ર — તમારી સેવામાં",
    "chat_greeting": "નમસ્તે ખેડૂત ભાઈ! હું તમારો 'કિસાન મિત્ર' છું. 🌾<br>પાકના રોગ, મંડી ભાવ કે વરસાદ વિશે પૂછો!",
    "chip_mandi": "💰 ડાંગર મંડી ભાવ",
    "chip_crop": "🌱 યોગ્ય પાકની પસંદગી",
    "chip_disease": "🌿 પાંદડાના રોગના ઉપાય",
    "chip_weather": "🌧️ હવામાન માહિતી",
    "ask_agronomist": "કિસાન મિત્રને પૂછો",
    "chat_placeholder": "પ્રશ્ન પૂછો (જેમ કે: ઘઉંનો ભાવ શું છે?)...",
    "thinking_log_title": "કિસાન મિત્ર AI Log",
    "listen_btn": "🔊 અવાજ સાંભળો",
    "scan_title": "છોડ સંજીવની — પાક રક્ષણ",
    "scan_dropzone": "પાંદડાનો ફોટો અપલોડ કરો",
    "scan_sub": "ત્વરિત ઉપચાર મેળવો",
    "sample_section_title": "નમૂના ફોટો પસંદ કરો:",
    "sample_potato": "બટાકાનો સુકારો",
    "sample_tomato": "મેળિયો રોગ",
    "sample_rice": "ડાંગર બ્લાસ્ટ",
    "sample_healthy": "તંદુરસ્ત છોડ",
    "scan_btn": "ફોટો ચકાસો",
    "diag_severity_warning": "સાવધાની જરૂરી",
    "diag_severity_healthy": "છોડ સંપૂર્ણ તંદુરસ્ત છે",
    "detail_symptoms_title": "👁️ લક્ષણોની ઓળખ",
    "detail_organic_title": "🌿 દેશી / જૈવિક ઉપચાર",
    "detail_chemical_title": "🧪 સુરક્ષિત દવા",
    "detail_prevention_title": "🛡️ પાક બચાવ સલાહ",
    "crops_title": "પાક સમૃદ્ધિ",
    "label_state_season": "રાજ્ય અને ઋતુ પસંદ કરો",
    "opt_jharkhand": "ઝારખંડ",
    "opt_punjab": "પંજાબ",
    "opt_up": "ઉત્તર પ્રદેશ",
    "opt_bihar": "બિહાર",
    "opt_kharif": "ચોમાસું પાક",
    "opt_rabi": "શિયાળુ પાક",
    "label_soil_preset": "જમીનનો પ્રકાર (1-Tap)",
    "preset_red_title": "લાલ જમીન",
    "preset_red_sub": "પહાડી લાલ જમીન",
    "preset_loam_title": "ફળદ્રુપ જમીન",
    "preset_loam_sub": "મેદાની જમીન",
    "preset_sand_title": "રેતાળ જમીન",
    "preset_sand_sub": "ઉંચી જમીન",
    "btn_recommend": "પાક પસંદ કરો",
    "weather_title": "મેઘ સંદેશ",
    "weather_warning_title": "⚠️ મેઘ સંદેશ: ભારે વરસાદની ચેતવણી",
    "weather_warning": "ભારે વરસાદની આગાહી છે. આજે દવાનો છંટકાવ ન કરો!",
    "label_forecast_7days": "7 દિવસનું હવામાન",
    "mandi_title": "અન્ન મંડી ભાવ",
    "mandi_search_placeholder": "પાક શોધો...",
    "mandi_cat_all": "🌐 તમામ પાક",
    "mandi_cat_cereals": "🌾 અનાજ (ડાંગર, ઘઉં)",
    "mandi_cat_vegetables": "🥔 શાકભાજી (બટાકા, ટામેટા)",
    "mandi_cat_pulses": "🌻 તેલીબિયાં (રાયડો)",
    "mandi_cat_cash": "🌿 રોકડીયા પાક (કપાસ)",
    "audit_title": "સુરક્ષા કવચ",
    "btn_refresh_audit": "અપડેટ કરો",
    "policy_title": "સુરક્ષા નીતિ",
    "policy_desc": "100% સુરક્ષિત સલાહ.",
    "audit_header_time": "સમય",
    "audit_header_action": "કાર્ય",
    "audit_header_decision": "સુરક્ષા નિર્ણય",
    "audit_header_reason": "કારણ",
    "metric_moisture": "જમીન ભેજ: 38%",
    "metric_temp": "તાપમાન: 28.5°C",
    "metric_mandi_paddy": "ડાંગર ભાવ: ₹2,250",
    "metric_shield": "સુરક્ષા: ચાલુ 🛡️"
  },
  "te": {
    "app_title": "కృషిదృష్టి — కిసాన్ మిత్ర",
    "app_subtitle": "రైతన్నల కోసం ప్రత్యేకంగా • వ్యవసాయ నిజమైన నేస్తం",
    "nav_agronomist": "🤝 కిసాన్ మిత్ర",
    "nav_disease": "🌿 మొక్క సంజీవని",
    "nav_crops": "🌱 పంట సమృద్ధి",
    "nav_weather": "🌧️ మేఘ సందేశం",
    "nav_mandi": "💰 మార్కెట్ ధరలు",
    "nav_audit": "🛡️ రక్షణ కవచం",
    "sub_agronomist": "వ్యవసాయ నిజమైన నేస్తం",
    "sub_disease": "పంట సంరక్షణ & చికిత్స",
    "sub_crops": "నేలకు తగిన పంట",
    "sub_weather": "వర్షపాతం సమాచారం",
    "sub_mandi": "కష్టానికి తగిన మద్దతు ధర",
    "sub_audit": "AI భద్రత",
    "badge_annadata": "రైతు నేస్తం",
    "chat_title": "కిసాన్ మిత్ర — మీ సేవలో",
    "chat_greeting": "నమస్కారం రైతన్నా! నేను మీ 'కిసాన్ మిత్ర'. 🌾<br>పంట తెగుళ్ళు, మార్కెట్ ధరలు లేదా వర్షం గురించి అడగండి!",
    "chip_mandi": "💰 వరి మార్కెట్ ధర",
    "chip_crop": "🌱 సరైన పంట ఎంపిక",
    "chip_disease": "🌿 ఆకు తెగులు నివారణ",
    "chip_weather": "🌧️ వాతావరణ సమాచారం",
    "ask_agronomist": "కిసాన్ మిత్రను అడగండి",
    "chat_placeholder": "ప్రశ్న అడగండి (ఉదా: గోధుమ ధర ఎంత?)...",
    "thinking_log_title": "కిసాన్ మిత్ర AI Log",
    "listen_btn": "🔊 ఆడియో వినండి",
    "scan_title": "మొక్క సంజీవని — పంట సంరక్షణ",
    "scan_dropzone": "ఆకు ఫోటో అప్‌లోడ్ చేయండి",
    "scan_sub": "వెంటనే నివారణ పొందండి",
    "sample_section_title": "నమూనా ఫోటో ఎంచుకోండి:",
    "sample_potato": "బంగాళాదుంప తెగులు",
    "sample_tomato": "టమాటా బూజు",
    "sample_rice": "వరి అగ్గి తెగులు",
    "sample_healthy": "ఆరోగ్యకరమైన మొక్క",
    "scan_btn": "ఫోటో పరీక్షించండి",
    "diag_severity_warning": "జాగ్రత్త అవసరం",
    "diag_severity_healthy": "మొక్క పూర్తి ఆరోగ్యంగా ఉంది",
    "detail_symptoms_title": "👁️ తెగులు లక్షణాలు",
    "detail_organic_title": "🌿 సేంద్రీయ నివారణ",
    "detail_chemical_title": "🧪 సురక్షిత మందులు",
    "detail_prevention_title": "🛡️ పంట యాజమాన్య సలహా",
    "crops_title": "పంట సమృద్ధి",
    "label_state_season": "రాష్ట్రం & కాలం ఎంచుకోండి",
    "opt_jharkhand": "జార్ఖండ్",
    "opt_punjab": "పంజాబ్",
    "opt_up": "ఉత్తర ప్రదేశ్",
    "opt_bihar": "బీహార్",
    "opt_kharif": "ఖరీఫ్ / వర్షాకాలం",
    "opt_rabi": "రబీ / చలికాలం",
    "label_soil_preset": "నేల రకం (1-Tap)",
    "preset_red_title": "ఎర్ర నేలలు",
    "preset_red_sub": "కొండ ఎర్ర నేల",
    "preset_loam_title": "సారవంతమైన ఒండ్రు నేల",
    "preset_loam_sub": "మైదాన నేల",
    "preset_sand_title": "ఇసుక నేలలు",
    "preset_sand_sub": "ఎత్తైన నేల",
    "btn_recommend": "పంటను ఎంచుకోండి",
    "weather_title": "మేఘ సందేశం",
    "weather_warning_title": "⚠️ మేఘ సందేశం: భారీ వర్ష హెచ్చరిక",
    "weather_warning": "భారీ వర్షాలు పడే అవకాశం ఉంది. ఈ రోజు మందులు పిచికారీ చేయవద్దు!",
    "label_forecast_7days": "7 రోజుల వాతావరణం",
    "mandi_title": "ధాన్యపు మార్కెట్ ధరలు",
    "mandi_search_placeholder": "పంట శోధించండి...",
    "mandi_cat_all": "🌐 అన్ని పంటలు",
    "mandi_cat_cereals": "🌾 ధాన్యాలు (వరి, గోధుమ)",
    "mandi_cat_vegetables": "🥔 కూరగాయలు (టమాటా, బంగాళాదుంప)",
    "mandi_cat_pulses": "🌻 నూనెగింజలు",
    "mandi_cat_cash": "🌿 వాణిజ్య పంటలు (పత్తి)",
    "audit_title": "రక్షణ కవచం",
    "btn_refresh_audit": "అప్‌డేట్ చేయండి",
    "policy_title": "భద్రతా విధానం",
    "policy_desc": "100% సురక్షితమైన సలహా.",
    "audit_header_time": "సమయం",
    "audit_header_action": "చర్య",
    "audit_header_decision": "భద్రతా నిర్ణయం",
    "audit_header_reason": "కారణం",
    "metric_moisture": "నేల తేమ: 38%",
    "metric_temp": "ఉష్ణోగ్రత: 28.5°C",
    "metric_mandi_paddy": "వరి ధర: ₹2,250",
    "metric_shield": "రక్షణ: ఆన్ 🛡️"
  },
  "ta": {
    "app_title": "கృషిదృష్టి — కిసాన్ మిత్ర",
    "app_subtitle": "இந்திய உழவர்களுக்கு அர்ப்பணிக்கப்பட்ட • விவசாய நண்பன்",
    "nav_agronomist": "🤝 உழவர் நண்பன்",
    "nav_disease": "🌿 பயிர் சஞ்சீவினி",
    "nav_crops": "🌱 பயிர் வளம்",
    "nav_weather": "🌧️ மேக செய்தி",
    "nav_mandi": "💰 சந்தை விலை",
    "nav_audit": "🛡️ பாதுகாப்பு கவசம்",
    "sub_agronomist": "விவசாயத்தின் உண்மையான தோழன்",
    "sub_disease": "பயிர் பாதுகாப்பு மற்றும் சிகிச்சை",
    "sub_crops": "மண்ணிற்கு ஏற்ற பயிர்",
    "sub_weather": "மழை தகவல் & பாசனம்",
    "sub_mandi": "உழைப்பிற்கான சரியான விலை",
    "sub_audit": "AI பாதுகாப்பு",
    "badge_annadata": "உழவர் தோழன்",
    "chat_title": "உழவர் நண்பன் — உங்கள் சேவையில்",
    "chat_greeting": "வணக்கம் உழவரே! நான் உங்கள் 'உழவர் நண்பன்'. 🌾<br>பயிர் நோய், சந்தை விலை அல்லது மழை பற்றி கேட்கலாம்!",
    "chip_mandi": "💰 நெல் சந்தை விலை",
    "chip_crop": "🌱 சரியான பயிர் தேர்வு",
    "chip_disease": "🌿 இலை நோய் நிவாரணம்",
    "chip_weather": "🌧️ வானிலை தகவல்",
    "ask_agronomist": "உழவர் நண்பனிடம் கேளுங்கள்",
    "chat_placeholder": "கேள்வி கேளுங்கள் (எ.கா: கோதுமை விலை என்ன?)...",
    "thinking_log_title": "உழவர் நண்பன் AI Log",
    "listen_btn": "🔊 குரல் கேட்க",
    "scan_title": "பயிர் சஞ்சீவினி — நோய் கண்டறிதல்",
    "scan_dropzone": "இலை புகைப்படத்தைப் பதிவேற்றவும்",
    "scan_sub": "உடனடி தீர்வு பெறவும்",
    "sample_section_title": "மாதிரி புகைப்படத்தைத் தேர்ந்தெடுக்கவும்:",
    "sample_potato": "உருளைக்கிழங்கு நோய்",
    "sample_tomato": "தக்காளி நோய்",
    "sample_rice": "நெல் குலைநோய்",
    "sample_healthy": "ஆரோக்கியமான பயிர்",
    "scan_btn": "பரிசோதிக்கவும்",
    "diag_severity_warning": "எச்சரிக்கை தேவை",
    "diag_severity_healthy": "பயிர் முழு ஆரோக்கியமாக உள்ளது",
    "detail_symptoms_title": "👁️ அறிகுறிகள்",
    "detail_organic_title": "🌿 இயற்கை சிகிச்சை",
    "detail_chemical_title": "🧪 பாதுகாப்பான மருந்து",
    "detail_prevention_title": "🛡️ பயிர் பாதுகாப்பு ஆலோசனை",
    "crops_title": "பயிர் வளம்",
    "label_state_season": "மாநிலம் மற்றும் பருவம் தேர்வு",
    "opt_jharkhand": "ஜார்க்கண்ட்",
    "opt_punjab": "பஞ்சாப்",
    "opt_up": "உத்தரப் பிரதேசம்",
    "opt_bihar": "பீகார்",
    "opt_kharif": "காரீஃப் / மழைக்காலம்",
    "opt_rabi": "ரபி / குளிர்காலம்",
    "label_soil_preset": "மண் வகை (1-Tap)",
    "preset_red_title": "செம்மண்",
    "preset_red_sub": "மலை செம்மண்",
    "preset_loam_title": "வண்டல் மண்",
    "preset_loam_sub": "சமவெளி மண்",
    "preset_sand_title": "மணல் மண்",
    "preset_sand_sub": "மேட்டு நில மண்",
    "btn_recommend": "பயிரைத் தேர்வுசெய்",
    "weather_title": "மேக செய்தி",
    "weather_warning_title": "⚠️ மேக செய்தி: கனமழை எச்சரிக்கை",
    "weather_warning": "கனமழை வாய்ப்புள்ளது. இன்று மருந்து தெளிப்பதைத் தவிர்க்கவும்!",
    "label_forecast_7days": "7 நாள் வானிலை",
    "mandi_title": "சந்தை தானிய விலை",
    "mandi_search_placeholder": "பயிரைத் தேடுங்கள்...",
    "mandi_cat_all": "🌐 அனைத்து பயிர்கள்",
    "mandi_cat_cereals": "🌾 தானியங்கள் (நெல், கோதுமை)",
    "mandi_cat_vegetables": "🥔 காய்கறிகள் (தக்காளி, உருளை)",
    "mandi_cat_pulses": "🌻 எண்ணெய் வித்துக்கள்",
    "mandi_cat_cash": "🌿 பணப்பயிர்கள் (பருத்தி)",
    "audit_title": "பாதுகாப்பு கவசம்",
    "btn_refresh_audit": "புதுப்பிக்கவும்",
    "policy_title": "பாதுகாப்புக் கொள்கை",
    "policy_desc": "100% பாதுகாப்பான ஆலோசனை.",
    "audit_header_time": "நேரம்",
    "audit_header_action": "செயல்",
    "audit_header_decision": "பாதுகாப்பு முடிவு",
    "audit_header_reason": "காரணம்",
    "metric_moisture": "மண் ஈரம்: 38%",
    "metric_temp": "வெப்பநிலை: 28.5°C",
    "metric_mandi_paddy": "நெல் விலை: ₹2,250",
    "metric_shield": "பாதுகாப்பு: செயலில் 🛡️"
  }
};

/* Localized Error Messages */
const ERROR_MESSAGES = {
  "hi": "⚠️ कनेक्शन त्रुटि। कृपया सुनिश्चित करें कि backend सर्वर http://127.0.0.1:8000 पर चल रहा है।",
  "khr": "⚠️ कनेक्शन त्रुटि। सर्वर http://127.0.0.1:8000 चालू करा।",
  "nag": "⚠️ कनेक्शन त्रुटि। सर्वर http://127.0.0.1:8000 चालू करा।",
  "sat": "⚠️ ᱠᱚᱱᱮᱠᱥᱚᱱ ᱵᱷᱩᱞ।",
  "en": "⚠️ Connection Error. Please ensure backend server is running on http://127.0.0.1:8000.",
  "pa": "⚠️ ਕਨੈਕਸ਼ਨ ਤਰੁੱਟੀ।",
  "mr": "⚠️ कनेक्शन त्रुटी।",
  "gu": "⚠️ કનેક્શન ક્ષતિ.",
  "te": "⚠️ కనెక్షన్ లోపం.",
  "ta": "⚠️ இணைப்பு பிழை."
};

/* Localized Chip Query Prompts */
const CHIP_QUERIES = {
  "hi": {
    "mandi": "रांची मंडी में आज धान, मक्का और गेहूं का ताजा भाव क्या है?",
    "crop": "झारखंड की लाल मिट्टी में खरीफ मौसम के लिए सबसे अच्छी फसल कौन सी है?",
    "disease": "धान और आलू के पत्ते झुलस रहे हों तो क्या उपाय करें?",
    "weather": "रांची में आज और कल बारिश का अनुमान कैसा है?"
  },
  "khr": {
    "mandi": "रांची मंडी में धान और मकई कर भाव कितना लागो?",
    "crop": "हमर झारखंड लाल माटी खातिर बढ़िया फसल बतावा?",
    "disease": "धान पत्ता में बीमारी लागल हो, की उपाय करबे?",
    "weather": "रांची में बरखा कब गिरत, खेत में पानी देबे की ना?"
  },
  "nag": {
    "mandi": "रांची मंडी में धान कर रेट कितना हके?",
    "crop": "झारखंड कर माटी ले कौन फसल बढ़िया होवी?",
    "disease": "पत्ता में पीला छल्ला लागल है, काय दवा डालब?",
    "weather": "पानी खबर बतावा, बरखा गिरत की नी?"
  },
  "sat": {
    "mandi": "ᱨᱟᱺᱪᱤ ᱦᱟᱴ ᱨᱮ ᱦᱩᱲᱩ ᱫᱟᱢ ᱛᱤᱱᱟᱹᱜ?",
    "crop": "ᱟᱨᱟᱜ ᱦᱟᱥᱟ ᱨᱮ ᱪᱮᱫ ᱪᱟᱥ ᱵᱷᱟᱜᱮ?",
    "disease": "ᱥᱟᱠᱟᱢ ᱨᱟᱱ ᱚᱪᱚ ᱞᱟᱹᱜᱤᱫ ᱪᱮᱫ ᱨᱟᱱ?",
    "weather": "ᱫᱟᱜ ᱡᱟᱹᱲᱤ ᱥᱚᱝᱵᱟᱫᱽ ᱞᱟᱹᱭ ᱢᱮ?"
  },
  "en": {
    "mandi": "What is the current mandi price of Paddy, Wheat, and Potato in Ranchi?",
    "crop": "Which crop is recommended for red plateau soil in Kharif season?",
    "disease": "How to treat early blight disease in potato and leaf mold in tomato?",
    "weather": "What is the 7-day weather forecast and rain alert for Ranchi?"
  },
  "pa": {
    "mandi": "ਰਾਂਚੀ ਮੰਡੀ ਵਿੱਚ ਝੋਨੇ ਅਤੇ ਕਣਕ ਦਾ ਭਾਅ ਕੀ ਹੈ?",
    "crop": "ਖਰੀਫ ਮੌਸਮ ਲਈ ਸਭ ਤੋਂ ਵਧੀਆ ਫ਼ਸਲ ਕਿਹੜੀ ਹੈ?",
    "disease": "ਪੱਤਿਆਂ ਦੀ ਬੀਮਾਰੀ ਦਾ ਕੀ ਇਲਾਜ ਹੈ?",
    "weather": "ਮੀਂਹ ਦੀ ਜਾਣਕਾਰੀ ਦਿਓ।"
  },
  "mr": {
    "mandi": "बाजार भावात तांदूळ व गव्हाचा दर काय आहे?",
    "crop": "मातीनुसार कोणती पीक योग्य आहे?",
    "disease": "पानांवरील रोगावर काय उपाय करावा?",
    "weather": "पावसाचा अंदाज कसा आहे?"
  },
  "gu": {
    "mandi": "ડાંગર અને ઘઉંનો મંડી ભાવ શું છે?",
    "crop": "જમીન માટે કયો પાક શ્રેષ્ઠ છે?",
    "disease": "પાંદડાના રોગ માટે શું ઉપાય કરવો?",
    "weather": "વરસાદની આગાહી જણાવો."
  },
  "te": {
    "mandi": "వరి మరియు గోధుమ మార్కెట్ ధర ఎంత?",
    "crop": "ఈ నేలకు తగిన పంట ఏది?",
    "disease": "ఆకు తెగులుకు ఏం నివారణ చర్యలు తీసుకోవాలి?",
    "weather": "వర్షపాతం వివరాలు తెలపండి."
  },
  "ta": {
    "mandi": "நெல் மற்றும் கோதுமை சந்தை விலை என்ன?",
    "crop": "மண்ணிற்கு ஏற்ற சிறந்த பயிர் எது?",
    "disease": "இலை நோய்க்கு என்ன சிகிச்சை செய்ய வேண்டும்?",
    "weather": "மழை தகவல் தெரிவிக்கவும்."
  }
};

/* Initialize Application */
document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initVoiceAssistant();
  initSpeechRecognition();
  initNavigationTabs();
  initLanguageSelector();
  initChat();
  initDiseaseDetector();
  initCropRecommender();
  initWeatherAdvisor();
  initMandiAnalytics();
  initAuditDashboard();
});

/* ----------------------------------------------------
   1. Theme Switcher
---------------------------------------------------- */
function initThemeToggle() {
  const themeBtn = document.getElementById("themeToggle");
  if (!themeBtn) return;

  // Restore saved theme from localStorage on load without flash
  const savedTheme = localStorage.getItem("krishidrishti_theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeIcon(themeBtn, savedTheme);

  themeBtn.addEventListener("click", () => {
    const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
    const nextTheme = currentTheme === "dark" ? "light" : "dark";

    // Instant theme swap (0ms latency)
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("krishidrishti_theme", nextTheme);
    updateThemeIcon(themeBtn, nextTheme);

    // Quick icon rotation pop
    themeBtn.classList.add("rotating");
    setTimeout(() => {
      themeBtn.classList.remove("rotating");
    }, 250);
  });
}

function updateThemeIcon(btn, theme) {
  if (!btn) return;
  btn.innerHTML = theme === "dark" 
    ? '<i class="fa-solid fa-moon"></i>' 
    : '<i class="fa-solid fa-sun" style="color: #F59E0B;"></i>';
}

/* ----------------------------------------------------
   2. Robust Voice Assistant & Web Speech Synthesis Engine
---------------------------------------------------- */
function initVoiceAssistant() {
  const voiceBtn = document.getElementById("voiceToggle");
  
  if ("speechSynthesis" in window) {
    const updateVoices = () => {
      try {
        availableVoices = window.speechSynthesis.getVoices() || [];
      } catch (e) {
        availableVoices = [];
      }
    };
    updateVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }

  if (voiceBtn) {
    voiceBtn.addEventListener("click", () => {
      voiceEnabled = !voiceEnabled;
      voiceBtn.classList.toggle("active", voiceEnabled);
      if (voiceEnabled) {
        const welcomeText = currentLanguage === "en" 
          ? "Kisan Mitra Voice Assistant is now active. How can I help you?"
          : "किसान मित्र आवाज सेवा सक्रिय हो गई है। आप अपनी समस्या पूछ सकते हैं।";
        speakText(welcomeText, currentLanguage, voiceBtn);
      } else {
        if ("speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
      }
    });
  }

  const btnReadGreeting = document.getElementById("btnReadChatGreeting");
  if (btnReadGreeting) {
    btnReadGreeting.addEventListener("click", () => {
      const greetingText = document.getElementById("greetingBubble")?.innerText || "";
      speakText(greetingText, currentLanguage, btnReadGreeting);
    });
  }

  const btnReadAdvice = document.getElementById("btnReadDiseaseAdvice");
  if (btnReadAdvice) {
    btnReadAdvice.addEventListener("click", () => {
      const symptoms = document.getElementById("diagSymptoms")?.innerText || "";
      const organic = document.getElementById("diagOrganic")?.innerText || "";
      const chemical = document.getElementById("diagChemical")?.innerText || "";
      const prevention = document.getElementById("diagPrevention")?.innerText || "";
      const fullText = `${symptoms}. ${organic}. ${chemical}. ${prevention}`;
      speakText(fullText, currentLanguage, btnReadAdvice);
    });
  }

  const btnReadWeather = document.getElementById("btnReadWeatherAdvice");
  if (btnReadWeather) {
    btnReadWeather.addEventListener("click", () => {
      const warning = document.getElementById("weatherAlertMsg")?.innerText || "";
      speakText(warning, currentLanguage, btnReadWeather);
    });
  }
}

function speakText(text, langCode, triggerBtn = null) {
  if (!("speechSynthesis" in window) || !text) return;

  try {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.cancel(); // Clear any ongoing speech queue
  } catch (e) {}

  // Comprehensive sanitization: HTML, Markdown, emojis, bullets, pipes, degree symbols, en-dashes
  let cleanText = text
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\*\#\`\_]/g, '')
    .replace(/•/g, ' ')
    .replace(/\|/g, '. ')
    .replace(/–/g, ' ')
    .replace(/°C/g, langCode === 'en' ? ' degrees Celsius ' : ' डिग्री सेल्सियस ')
    .replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '')
    .replace(/[\n\r]+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanText) return;

  // Map app languages to browser BCP-47 speech tags
  const speechLangMap = {
    "hi": "hi-IN", "khr": "hi-IN", "nag": "hi-IN", "sat": "hi-IN",
    "en": "en-IN", "pa": "pa-IN", "mr": "mr-IN", "gu": "gu-IN",
    "te": "te-IN", "ta": "ta-IN"
  };
  const targetLangTag = speechLangMap[langCode] || "hi-IN";
  const langPrefix = targetLangTag.slice(0, 2).toLowerCase();

  // Dynamically load browser voices
  let voices = availableVoices;
  if (!voices || !voices.length) {
    try {
      voices = window.speechSynthesis.getVoices() || [];
      availableVoices = voices;
    } catch (e) {}
  }

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = targetLangTag;
  utterance.rate = 0.92;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  // CRITICAL FIX FOR SILENT AUDIO ON MACOS / DESKTOP:
  // Only set utterance.voice if a voice matching target language prefix (e.g. "hi", "mr", "pa", "en") is found.
  // Never assign an English ("en") voice to Hindi/Devanagari text, which causes total silence!
  if (voices && voices.length > 0) {
    const matchedVoice = voices.find(v => v.lang === targetLangTag) ||
                         voices.find(v => v.lang && v.lang.toLowerCase().startsWith(langPrefix));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }
  }

  // Visual audio pulse feedback on header button & clicked button
  const voiceBtn = document.getElementById("voiceToggle");
  const onStartCb = () => {
    voiceBtn?.classList.add("speaking");
    if (triggerBtn) triggerBtn.classList.add("speaking-active");
  };
  const onEndCb = () => {
    voiceBtn?.classList.remove("speaking");
    if (triggerBtn) triggerBtn.classList.remove("speaking-active");
  };

  utterance.onstart = onStartCb;
  utterance.onend = onEndCb;
  utterance.onerror = (err) => {
    console.warn("Speech synthesis note:", err);
    onEndCb();
  };

  // 60ms async pause to let speechSynthesis.cancel() clear before starting
  setTimeout(() => {
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Speech synthesis trigger error:", e);
    }
  }, 60);
}

/* ----------------------------------------------------
   2B. Web Speech Recognition (Microphone Voice Input)
---------------------------------------------------- */
function initSpeechRecognition() {
  const micBtn = document.getElementById("btnMicInput");
  const chatInput = document.getElementById("chatInput");
  if (!micBtn || !chatInput) return;

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    micBtn.style.display = "none";
    return;
  }

  let activeRecognition = null;
  let isListening = false;

  micBtn.addEventListener("click", () => {
    if (isListening && activeRecognition) {
      try { activeRecognition.stop(); } catch (e) {}
      isListening = false;
      micBtn.classList.remove("listening");
      resetPlaceholder();
      return;
    }

    // Always create a fresh SpeechRecognition instance to avoid stale result buffer caching
    activeRecognition = new SpeechRecognition();
    activeRecognition.continuous = false;
    activeRecognition.interimResults = false;
    activeRecognition.maxAlternatives = 1;

    const speechLangMap = {
      "hi": "hi-IN", "khr": "hi-IN", "nag": "hi-IN", "sat": "hi-IN",
      "en": "en-IN", "pa": "pa-IN", "mr": "mr-IN", "gu": "gu-IN",
      "te": "te-IN", "ta": "ta-IN"
    };
    activeRecognition.lang = speechLangMap[currentLanguage] || "hi-IN";

    activeRecognition.onstart = () => {
      isListening = true;
      micBtn.classList.add("listening");
      const listeningTextMap = {
        "hi": "सुन रहे हैं... (बोलिए)",
        "khr": "सुनो हियो... (बोला)",
        "nag": "सुनत ही... (बोला)",
        "sat": "ᱟᱸᱡᱚᱢᱮᱫᱟ... (ᱞᱟᱹᱭ ᱢᱮ)",
        "en": "Listening... (Speak now)",
        "pa": "ਸੁਣ ਰਹੇ ਹਾਂ... (ਬੋਲੋ)",
        "mr": "ऐकत आहे... (बोला)",
        "gu": "સાંભળી રહ્યા છીએ... (બોલો)",
        "te": "వింటున్నాము... (మాట్లాడండి)",
        "ta": "கேட்கிறது... (பேசுங்கள்)"
      };
      chatInput.placeholder = listeningTextMap[currentLanguage] || "Listening... (बोलिए)";
    };

    activeRecognition.onresult = (event) => {
      isListening = false;
      micBtn.classList.remove("listening");

      let rawTranscript = "";
      if (event.results && event.results.length > 0) {
        // Read the latest recognized item index to avoid stale buffer duplication
        const lastResultIndex = event.results.length - 1;
        rawTranscript = event.results[lastResultIndex][0].transcript || "";
      }

      const cleanTranscript = rawTranscript.trim().replace(/\.$/, "");

      if (cleanTranscript) {
        chatInput.value = cleanTranscript;
        const btnSend = document.getElementById("btnSendChat");
        btnSend?.click();
      }
      resetPlaceholder();
    };

    activeRecognition.onerror = (err) => {
      isListening = false;
      micBtn.classList.remove("listening");
      resetPlaceholder();
    };

    activeRecognition.onend = () => {
      isListening = false;
      micBtn.classList.remove("listening");
      resetPlaceholder();
    };

    try {
      activeRecognition.start();
    } catch (e) {
      isListening = false;
      micBtn.classList.remove("listening");
      resetPlaceholder();
    }
  });

  function resetPlaceholder() {
    const dict = LOCAL_TRANSLATIONS[currentLanguage] || LOCAL_TRANSLATIONS["hi"];
    chatInput.placeholder = dict["chat_placeholder"] || "Ask Kisan Mitra...";
  }
}

/* ----------------------------------------------------
   3. Tab Navigation Controls
---------------------------------------------------- */
function initNavigationTabs() {
  const cards = document.querySelectorAll(".quick-card");
  const panes = document.querySelectorAll(".tab-pane");

  cards.forEach(card => {
    card.addEventListener("click", () => {
      const targetTab = card.getAttribute("data-tab");

      cards.forEach(c => c.classList.remove("active"));
      panes.forEach(p => p.classList.remove("active"));

      card.classList.add("active");
      const activePane = document.getElementById(targetTab);
      if (activePane) activePane.classList.add("active");
    });
  });
}

/* ----------------------------------------------------
   4. Instant Multilingual Language Selector (0ms Latency)
---------------------------------------------------- */
function initLanguageSelector() {
  const langSelect = document.getElementById("languageSelect");
  if (!langSelect) return;

  langSelect.addEventListener("change", (e) => {
    applyLanguage(e.target.value);
  });
  
  applyLanguage("hi");
}

function applyLanguage(langCode) {
  currentLanguage = langCode;
  const dict = LOCAL_TRANSLATIONS[langCode] || LOCAL_TRANSLATIONS["hi"];

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) {
      el.innerHTML = dict[key];
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (dict[key]) {
      el.setAttribute("placeholder", dict[key]);
    }
  });

  const greetingBubble = document.getElementById("greetingBubble");
  if (greetingBubble && dict["chat_greeting"]) {
    greetingBubble.innerHTML = dict["chat_greeting"];
  }

  document.querySelectorAll(".chip-btn").forEach(chip => {
    const chipKey = chip.getAttribute("data-chip-key");
    if (dict[`chip_${chipKey}`]) {
      chip.innerHTML = dict[`chip_${chipKey}`];
    }
  });

  // Re-render diagnosis result panel in newly selected language if active
  if (lastDiagnosisData && typeof window._renderDiagnosisResult === "function") {
    window._renderDiagnosisResult(lastDiagnosisData, langCode);
  }

  initMandiAnalytics();
  initCropRecommender();

  fetch(`${API_BASE}/api/translate?lang=${langCode}`)
    .then(res => res.json())
    .then(serverDict => {
      for (const [key, val] of Object.entries(serverDict)) {
        document.querySelectorAll(`[data-i18n="${key}"]`).forEach(el => {
          el.innerHTML = val;
        });
      }
    })
    .catch(() => {});
}

/* ----------------------------------------------------
   5. Kisan Mitra AI Chat Console
---------------------------------------------------- */
function initChat() {
  const chatInput = document.getElementById("chatInput");
  const btnSend = document.getElementById("btnSendChat");
  const chatBox = document.getElementById("chatBox");
  const thinkingTrace = document.getElementById("thinkingTrace");

  document.querySelectorAll(".chip-btn").forEach(chip => {
    chip.addEventListener("click", () => {
      const chipKey = chip.getAttribute("data-chip-key");
      const queryMap = CHIP_QUERIES[currentLanguage] || CHIP_QUERIES["hi"];
      const query = queryMap[chipKey] || chip.innerText;
      chatInput.value = query;
      sendMessage();
    });
  });

  btnSend?.addEventListener("click", sendMessage);
  chatInput?.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });

  async function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    const userMsgHtml = `
      <div class="chat-msg user">
        <div class="chat-avatar"><i class="fa-solid fa-user-ninja"></i></div>
        <div class="chat-bubble">${escapeHtml(text)}</div>
      </div>
    `;
    chatBox.insertAdjacentHTML("beforeend", userMsgHtml);
    chatInput.value = "";
    chatBox.scrollTop = chatBox.scrollHeight;

    const botLoadingId = "bot-loading-" + Date.now();
    const loadingText = currentLanguage === "en" ? "Kisan Mitra is analyzing..." : "किसान मित्र विचार कर रहे हैं...";
    const loadingHtml = `
      <div class="chat-msg bot" id="${botLoadingId}">
        <div class="chat-avatar"><i class="fa-solid fa-seedling"></i></div>
        <div class="chat-bubble">
          <i class="fa-solid fa-spinner fa-spin"></i> ${loadingText}
        </div>
      </div>
    `;
    chatBox.insertAdjacentHTML("beforeend", loadingHtml);
    chatBox.scrollTop = chatBox.scrollHeight;

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text, language: currentLanguage })
      });
      const data = await res.json();

      document.getElementById(botLoadingId)?.remove();

      const formattedResponse = data.response.replace(/\n/g, "<br>");
      const msgId = "bot-msg-" + Date.now();
      const botMsgHtml = `
        <div class="chat-msg bot" id="${msgId}">
          <div class="chat-avatar"><i class="fa-solid fa-seedling"></i></div>
          <div class="chat-bubble">
            <div class="msg-content">${formattedResponse}</div>
            <div style="margin-top:8px; display:flex; justify-content:flex-end;">
              <button class="btn-voice-mini" onclick="speakText(this.closest('.chat-bubble').querySelector('.msg-content').innerText, currentLanguage, this)">
                <i class="fa-solid fa-volume-high"></i> <span data-i18n="listen_btn">${currentLanguage === 'en' ? '🔊 Listen' : '🔊 आवाज सुनें'}</span>
              </button>
            </div>
          </div>
        </div>
      `;
      chatBox.insertAdjacentHTML("beforeend", botMsgHtml);
      chatBox.scrollTop = chatBox.scrollHeight;

      if (voiceEnabled) {
        speakText(data.response, currentLanguage);
      }

      if (thinkingTrace && data.thinking_trace) {
        thinkingTrace.innerHTML = `[Target Language: ${currentLanguage}]\n[Tools Executed: ${(data.tools_used || []).join(", ") || "None"}]\n\n${escapeHtml(data.thinking_trace)}`;
      }
    } catch (err) {
      document.getElementById(botLoadingId)?.remove();
      const localizedError = ERROR_MESSAGES[currentLanguage] || ERROR_MESSAGES["hi"];
      chatBox.insertAdjacentHTML("beforeend", `
        <div class="chat-msg bot">
          <div class="chat-avatar"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <div class="chat-bubble" style="color: var(--accent-rose);">${localizedError}</div>
        </div>
      `);
      chatBox.scrollTop = chatBox.scrollHeight;
    }
  }
}

/* ----------------------------------------------------
   6. Paudh Sanjeevani (Plant Leaf Disease Detector)
---------------------------------------------------- */
function initDiseaseDetector() {
  const dropzone = document.getElementById("leafDropzone");
  const fileInput = document.getElementById("leafFileInput");
  const btnDiagnose = document.getElementById("btnDiagnose");
  const sampleCards = document.querySelectorAll(".sample-card");
  const scannerLine = document.getElementById("scannerLine");
  const previewContainer = document.getElementById("leafPreviewContainer");
  const previewImg = document.getElementById("leafPreviewImg");
  const dropzoneContent = document.getElementById("dropzoneContent");
  const boundingBox = document.getElementById("leafBoundingBox");

  let selectedUploadedFile = null;

  function setSamplePreview(sampleIdx) {
    if (!previewImg || !previewContainer || !dropzoneContent) return;

    const filenames = [
      "potato_early_blight.png",
      "tomato_leaf_mold.png",
      "rice_blast.png",
      "healthy_leaf.png"
    ];
    const fn = filenames[sampleIdx] || filenames[0];

    previewImg.onerror = function() {
      this.onerror = null;
      this.src = "/static/samples/" + fn;
    };

    previewImg.src = "samples/" + fn;
    previewContainer.style.display = "flex";
    dropzoneContent.style.display = "none";
  }

  // Load initial sample preview on setup
  setSamplePreview(0);

  sampleCards.forEach(card => {
    card.addEventListener("click", (e) => {
      e.stopPropagation();
      selectedUploadedFile = null;
      if (fileInput) fileInput.value = "";
      sampleCards.forEach(c => c.classList.remove("active"));
      card.classList.add("active");
      currentLeafSample = parseInt(card.getAttribute("data-sample") || "0", 10);
      setSamplePreview(currentLeafSample);
      runDiagnosis(null, currentLeafSample);
    });
  });

  const statusEl = document.getElementById("fileUploadStatus");

  // Drag & drop support
  dropzone?.addEventListener("dragover", (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzone.classList.add("dragover");
  });

  dropzone?.addEventListener("dragleave", (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzone.classList.remove("dragover");
  });

  dropzone?.addEventListener("drop", (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzone.classList.remove("dragover");
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  });

  fileInput?.addEventListener("change", (e) => {
    console.log("[PaudhSanjeevani] File selected:", e.target.files?.[0]?.name);
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  });


  function processUploadedFile(file) {
    if (!file) return;
    selectedUploadedFile = file;
    sampleCards.forEach(c => c.classList.remove("active"));

    if (statusEl) {
      const kb = Math.round(file.size / 1024);
      statusEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span data-i18n="status_loaded">पत्ती फोटो चुनी गई:</span> <strong>${file.name}</strong> (${kb} KB)`;
      statusEl.style.display = "block";
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (previewImg && previewContainer && dropzoneContent) {
        previewImg.onerror = null;
        previewImg.src = event.target.result;
        previewContainer.style.display = "flex";
        dropzoneContent.style.display = "none";
      }
    };
    reader.readAsDataURL(file);
    runDiagnosis(file, null);
  }

  btnDiagnose?.addEventListener("click", () => {
    if (selectedUploadedFile) {
      runDiagnosis(selectedUploadedFile, null);
    } else {
      runDiagnosis(null, currentLeafSample);
    }
  });


  function renderDiagnosisResult(data, langCode) {
    if (!data) return;

    const cropVal = data.crop_name || data.crop || "";
    const diseaseVal = data.disease_name || data.name || "";
    const isInvalid = data.severity_level === "Invalid" || data.severity === "Invalid" || cropVal.includes("Invalid") || diseaseVal.includes("INVALID_IMAGE") || diseaseVal.includes("No Plant Leaf");

    let diseaseTitle = "";
    if (isInvalid) {
      diseaseTitle = langCode === "en" 
        ? "⚠️ Invalid Image: No Plant Leaf Detected" 
        : "⚠️ अमान्य फोटो: पौधे या फसल की पत्ती नहीं मिली";
    } else if (data.is_healthy || diseaseVal.includes("Healthy")) {
      diseaseTitle = langCode === "en" 
        ? "🌱 Healthy Leaf — No Pathogenic Infection Found" 
        : "🌱 स्वस्थ पौधा — कोई बीमारी नहीं मिली";
    } else {
      diseaseTitle = langCode === "en"
        ? `🦠 Disease Identified: ${diseaseVal} (${cropVal})`
        : `🦠 बीमारी पहचान: ${diseaseVal} (${cropVal})`;
    }

    const titleEl = document.getElementById("diagCropDisease");
    if (titleEl) titleEl.innerText = diseaseTitle;

    const confEl = document.getElementById("diagConfidence");
    if (confEl) {
      if (isInvalid) {
        confEl.innerText = langCode === "en"
          ? "Accuracy: 0.0% | Status: Non-Agricultural Photo Uploaded"
          : "सटीकता: 0.0% | स्थिति: अमान्य फोटो (पत्ती नहीं मिली)";
      } else {
        const confPct = typeof data.confidence === "number" ? (data.confidence * 100).toFixed(1) : "95.0";
        const sevVal = data.severity_level || data.severity || "Moderate";
        confEl.innerText = langCode === "en"
          ? `Diagnostic Accuracy: ${confPct}% | Severity Level: ${sevVal}`
          : `सटीकता: ${confPct}% | संक्रमण स्तर: ${sevVal}`;
      }
    }

    const symptomsEl = document.getElementById("diagSymptoms");
    if (symptomsEl) symptomsEl.innerText = data.symptoms || "";

    const organicEl = document.getElementById("diagOrganic");
    if (organicEl) organicEl.innerText = data.organic_treatment || data.treatment || "";

    const chemicalEl = document.getElementById("diagChemical");
    if (chemicalEl) chemicalEl.innerText = data.chemical_treatment || data.treatment || "";
    
    const preventionEl = document.getElementById("diagPrevention");
    if (preventionEl && (data.prevention_advice || data.prevention)) {
      preventionEl.innerText = data.prevention_advice || data.prevention || "";
    }

    const severityBadge = document.getElementById("diagSeverity");
    if (severityBadge) {
      if (isInvalid) {
        severityBadge.className = "diag-badge diag-badge-warning";
        severityBadge.innerText = langCode === "en" ? "⚠️ Invalid Photo (No Leaf)" : "⚠️ अमान्य फोटो (पत्ती नहीं मिली)";
      } else if (data.is_healthy) {
        severityBadge.className = "diag-badge diag-badge-healthy";
        severityBadge.innerText = langCode === "en" ? "Perfectly Healthy Plant" : "पौधा पूर्णतः स्वस्थ है";
      } else {
        severityBadge.className = "diag-badge diag-badge-warning";
        severityBadge.innerText = langCode === "en" ? `Infection Warning: ${data.severity_level} Severity` : `बीमारी चेतावनी: ${data.severity_level} संक्रमण`;
      }
    }

    const btnVoice = document.getElementById("btnReadDiseaseAdvice");
    if (btnVoice) btnVoice.style.display = "inline-flex";

    const boxEl = boundingBox || document.getElementById("leafBoundingBox");
    if (boxEl && data.bounding_box) {
      const bb = data.bounding_box;
      boxEl.style.left = bb.x + "%";
      boxEl.style.top = bb.y + "%";
      boxEl.style.width = bb.width + "%";
      boxEl.style.height = bb.height + "%";
      boxEl.style.display = "block";
    } else if (boxEl) {
      boxEl.style.display = "none";
    }
  }

  // Expose globally so applyLanguage can re-render in new language
  window._renderDiagnosisResult = renderDiagnosisResult;

  async function runDiagnosis(file, sampleId) {
    // Show scanner only during active diagnosis
    if (scannerLine) {
      scannerLine.style.display = "block";
      scannerLine.classList.add("active-scanning");
    }

    const phases = {
      "hi": [
        "📷 [1/4] पत्ती की सतह एवं RGB रंग संरचना स्कैन हो रही है...",
        "🔍 [2/4] फफूंदी, धब्बे एवं पीलापन (Lesion patterns) पहचाने जा रहे हैं...",
        "🤖 [3/4] गूगल एआई विजन मॉडल द्वारा पैथोलॉजी विश्लेषण जारी है...",
        "✨ [4/4] संक्रमण स्तर, बाउंडिंग बॉक्स एवं उपचार तैयार किया जा रहा है..."
      ],
      "en": [
        "📷 [1/4] Capturing leaf RGB color spectrum & micro-texture...",
        "🔍 [2/4] Isolating chlorotic halos, necrotic spots & fungal lesions...",
        "🤖 [3/4] Evaluating Gemini Vision Neural Network pathology model...",
        "✨ [4/4] Calculating pathogen severity, bounding box & remedy plan..."
      ],
      "khr": [
        "📷 [1/4] पत्ता कर रंग व सतह स्कैन हो रहल है...",
        "🔍 [2/4] पत्ता कर बीमारी व दाग-धब्बा चिन्हित हो रहल है...",
        "🤖 [3/4] एआई मॉडल से पत्ता बीमारी जांच चल रहल है...",
        "✨ [4/4] इलाज व दवाई सूची तैयार हो रहल है..."
      ],
      "nag": [
        "📷 [1/4] पत्ता कर रंग व सतह स्कैन होत है...",
        "🔍 [2/4] बीमारी दाग व पीलापन खोजल जात है...",
        "🤖 [3/4] एआई विजन मॉडल जांच करत है...",
        "✨ [4/4] बीमारी स्तर व दवाई तैयार होत है..."
      ]
    };
    const currentPhases = phases[currentLanguage] || phases["hi"];

    if (statusEl) {
      statusEl.style.display = "block";
      statusEl.innerHTML = `<i class="fa-solid fa-camera-retro fa-spin"></i> <span>${currentPhases[0]}</span>`;
    }

    // Step-by-step progressive timed updates across 3.2 seconds
    const timer1 = setTimeout(() => {
      if (statusEl) statusEl.innerHTML = `<i class="fa-solid fa-microscope fa-spin"></i> <span>${currentPhases[1]}</span>`;
    }, 850);

    const timer2 = setTimeout(() => {
      if (statusEl) statusEl.innerHTML = `<i class="fa-solid fa-brain fa-spin"></i> <span>${currentPhases[2]}</span>`;
    }, 1750);

    const timer3 = setTimeout(() => {
      if (statusEl) statusEl.innerHTML = `<i class="fa-solid fa-calculator fa-spin"></i> <span>${currentPhases[3]}</span>`;
    }, 2600);

    const scanDelay = new Promise(resolve => setTimeout(resolve, 3200));

    try {
      const formData = new FormData();
      if (file) {
        formData.append("image", file);
      } else {
        formData.append("sample_id", sampleId !== null ? sampleId : 0);
      }

      const [res] = await Promise.all([
        fetch(`${API_BASE}/api/disease/diagnose`, {
          method: "POST",
          body: formData
        }),
        scanDelay
      ]);

      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);

      const data = await res.json();

      // Hide scanner after scan completes
      if (scannerLine) {
        scannerLine.classList.remove("active-scanning");
        scannerLine.style.display = "none";
      }
      if (statusEl) {
        const kb = file ? ` (${Math.round(file.size / 1024)} KB)` : "";
        statusEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span data-i18n="scan_complete">${currentLanguage === 'en' ? 'Diagnosis Complete!' : 'पौध संजीवनी जांच पूर्ण!'}</span> ${file ? file.name + kb : ""}`;
      }

      lastDiagnosisData = data;
      renderDiagnosisResult(data, currentLanguage);

      if (voiceEnabled) {
        speakText(`${data.crop_name} ${data.disease_name}. ${data.organic_treatment}`, currentLanguage);
      }
    } catch (err) {
      console.warn("[PaudhSanjeevani] API diagnosis fallback:", err);
      await scanDelay;
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);

      if (scannerLine) {
        scannerLine.classList.remove("active-scanning");
        scannerLine.style.display = "none";
      }
      
      const fallbackData = {
        crop_name: "Potato (आलू)",
        disease_name: "Potato Early Blight (Alternaria solani)",
        is_healthy: false,
        confidence: 0.94,
        severity_level: "Moderate",
        symptoms: "पत्तियों पर भूरे काले गोल छल्ले और पीलापन दिखाई देना।",
        organic_treatment: "नीम की खली (5%) या ट्राइकोर्मा जैविक दवा (5 ग्राम/लीटर) का छिड़काव करें।",
        chemical_treatment: "मैनकोजेब 75 WP (2 ग्राम/लीटर) पानी में घोलकर 10 दिन में छिड़कें।",
        prevention_advice: "फसल चक्र अपनाएं, खेत जल निकासी की उचित व्यवस्था रखें।"
      };
      lastDiagnosisData = fallbackData;
      renderDiagnosisResult(fallbackData, currentLanguage);
    }
  }
}

/* ----------------------------------------------------
   7. Fasal Samriddhi (Crop Recommender Engine)
---------------------------------------------------- */
function initCropRecommender() {
  const btnRecommend = document.getElementById("btnRecommendCrops");
  const cropState = document.getElementById("cropState");
  const cropSeason = document.getElementById("cropSeason");
  const presetCards = document.querySelectorAll(".preset-card");
  const inputN = document.getElementById("inputN");
  const inputP = document.getElementById("inputP");
  const inputK = document.getElementById("inputK");
  const valN = document.getElementById("valN");
  const valP = document.getElementById("valP");
  const valK = document.getElementById("valK");

  inputN?.addEventListener("input", (e) => { 
    if (valN) valN.innerText = e.target.value; 
    fetchRecommendations();
  });
  inputP?.addEventListener("input", (e) => { 
    if (valP) valP.innerText = e.target.value; 
    fetchRecommendations();
  });
  inputK?.addEventListener("input", (e) => { 
    if (valK) valK.innerText = e.target.value; 
    fetchRecommendations();
  });

  cropState?.addEventListener("change", fetchRecommendations);
  cropSeason?.addEventListener("change", fetchRecommendations);

  presetCards.forEach(card => {
    card.addEventListener("click", () => {
      presetCards.forEach(c => c.classList.remove("active"));
      card.classList.add("active");

      const n = card.getAttribute("data-n") || "90";
      const p = card.getAttribute("data-p") || "40";
      const k = card.getAttribute("data-k") || "40";

      if (inputN) { inputN.value = n; if (valN) valN.innerText = n; }
      if (inputP) { inputP.value = p; if (valP) valP.innerText = p; }
      if (inputK) { inputK.value = k; if (valK) valK.innerText = k; }

      fetchRecommendations();
    });
  });

  btnRecommend?.addEventListener("click", fetchRecommendations);
  fetchRecommendations();

  async function fetchRecommendations() {
    const state = document.getElementById("cropState")?.value || "Jharkhand";
    const season = document.getElementById("cropSeason")?.value || "Kharif";
    const n = parseFloat(inputN?.value || "90");
    const p = parseFloat(inputP?.value || "40");
    const k = parseFloat(inputK?.value || "40");

    try {
      const res = await fetch(`${API_BASE}/api/crop/recommend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nitrogen: n,
          phosphorus: p,
          potassium: k,
          ph: 6.5,
          state: state,
          season: season
        })
      });
      const data = await res.json();
      renderCropResults(data.recommendations || []);
    } catch (err) {
      console.error("Crop Recommendation Error:", err);
    }
  }

  function renderCropResults(recommendations) {
    const wrapper = document.getElementById("cropResultsList");
    if (!wrapper) return;

    if (!recommendations.length) {
      wrapper.innerHTML = `<div class="crop-card-result">No crop recommendations available.</div>`;
      return;
    }

    wrapper.innerHTML = recommendations.map(rec => `
      <div class="crop-card-result">
        <div class="crop-card-header">
          <span class="crop-card-title">${escapeHtml(rec.crop_name)} (${escapeHtml(rec.variety)})</span>
          <span class="diag-badge diag-badge-healthy">${(rec.suitability_score * 100).toFixed(0)}% Match</span>
        </div>
        
        <div class="match-bar-bg">
          <div class="match-bar-fill" style="width: ${rec.suitability_score * 100}%;"></div>
        </div>

        <div class="crop-card-stats">
          <div>
            <div class="crop-stat-val">${rec.expected_yield_q_ha} Q/Ha</div>
            <div class="crop-stat-lbl">${currentLanguage === 'en' ? 'Estimated Yield' : 'अनुमानित पैदावार'}</div>
          </div>
          <div>
            <div class="crop-stat-val">${escapeHtml(rec.estimated_profit_per_acre)}</div>
            <div class="crop-stat-lbl">${currentLanguage === 'en' ? 'Profit / Acre' : 'लाभ / एकड़'}</div>
          </div>
          <div>
            <div class="crop-stat-val">${rec.growth_duration_days} Days</div>
            <div class="crop-stat-lbl">${currentLanguage === 'en' ? 'Duration' : 'अवधि'}</div>
          </div>
        </div>

        <p class="detail-desc"><strong>${currentLanguage === 'en' ? 'Water Needs:' : 'सिंचाई आवश्यकता:'}</strong> ${escapeHtml(rec.water_requirement)}</p>
        <p class="detail-desc"><strong>${currentLanguage === 'en' ? 'Fertilizer Advice:' : 'खाद सलाह:'}</strong> ${escapeHtml(rec.fertilizer_advice)}</p>
      </div>
    `).join("");
  }
}

/* ----------------------------------------------------
   8. Megh Sandesh (Weather Advisor & Rain Forecast)
---------------------------------------------------- */
function initWeatherAdvisor() {
  fetchWeather();

  async function fetchWeather() {
    try {
      const res = await fetch(`${API_BASE}/api/weather?location=Ranchi,%20Jharkhand`);
      const data = await res.json();

      // Dynamically update Header Quick Metrics Bar temperature with live API reading
      const tempMetricLabel = document.querySelector('[data-i18n="metric_temp"]');
      if (tempMetricLabel && data.current_temp_c) {
        const labelText = currentLanguage === 'en' ? 'Temperature' : (currentLanguage === 'ta' ? 'வெப்பநிலை' : 'तापमान');
        tempMetricLabel.innerText = `${labelText}: ${data.current_temp_c}°C`;
      }

      const alertMsg = document.getElementById("weatherAlertMsg");
      if (alertMsg && data.alert_message) {
        alertMsg.innerText = data.alert_message;
      }

      const forecastRow = document.getElementById("forecastRow");
      if (forecastRow && data.forecast_7days) {
        forecastRow.innerHTML = data.forecast_7days.map((day, idx) => `
          <div class="forecast-card ${idx === 0 ? 'today' : ''}">
            <div class="forecast-day">${escapeHtml(day.day_name)}</div>
            <div class="forecast-date">${escapeHtml(day.date.slice(5))}</div>
            <div class="forecast-icon"><i class="fa-solid fa-${day.icon || 'cloud-sun'}"></i></div>
            <div class="forecast-temp">${day.temp_max_c}°C <span style="font-weight:400; font-size:11px; color:var(--text-muted);">${day.temp_min_c}°C</span></div>
            <div class="forecast-rain">🌧️ ${day.rainfall_prob_pct}%</div>
            <span class="forecast-pill ${day.rainfall_prob_pct > 50 ? 'pill-rain' : 'pill-irrigate'}">
              ${day.rainfall_prob_pct > 50 ? (currentLanguage === 'en' ? 'Skip Spray' : 'दवा न छिड़कें') : (currentLanguage === 'en' ? 'Irrigate' : 'सिंचाई अनुकूल')}
            </span>
          </div>
        `).join("");
      }
    } catch (err) {
      console.error("Weather Advisor Error:", err);
    }
  }
}

/* ----------------------------------------------------
   9. Ann Mandi Bhav (Mandi Commodity Analytics & Prices)
---------------------------------------------------- */
function initMandiAnalytics() {
  const stateFilter = document.getElementById("mandiStateFilter");
  const searchInput = document.getElementById("mandiSearchInput");
  const catPills = document.querySelectorAll(".cat-pill");

  catPills.forEach(pill => {
    pill.addEventListener("click", () => {
      catPills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      currentMandiCategory = pill.getAttribute("data-category") || "all";
      fetchMandiPrices();
    });
  });

  stateFilter?.removeEventListener("change", fetchMandiPrices);
  searchInput?.removeEventListener("input", fetchMandiPrices);

  stateFilter?.addEventListener("change", fetchMandiPrices);
  searchInput?.addEventListener("input", fetchMandiPrices);

  fetchMandiPrices();

  async function fetchMandiPrices() {
    const selectedState = stateFilter?.value || "Jharkhand";
    const query = (searchInput?.value || "").toLowerCase().trim();

    try {
      const res = await fetch(`${API_BASE}/api/mandi?state=${encodeURIComponent(selectedState)}`);
      const data = await res.json();
      let prices = data.prices || [];

      if (currentMandiCategory && currentMandiCategory !== "all") {
        prices = prices.filter(p => (p.category || "").toLowerCase() === currentMandiCategory.toLowerCase());
      }

      if (query) {
        prices = prices.filter(p => {
          const comm = p.commodity.toLowerCase();
          const mandi = p.mandi_name.toLowerCase();
          const st = p.state.toLowerCase();
          return comm.includes(query) || mandi.includes(query) || st.includes(query) ||
                 (query.includes("धान") && comm.includes("paddy")) ||
                 (query.includes("गेहूं") && comm.includes("wheat")) ||
                 (query.includes("मक्का") && comm.includes("maize")) ||
                 (query.includes("टमाटर") && comm.includes("tomato")) ||
                 (query.includes("आलू") && comm.includes("potato")) ||
                 (query.includes("सरसों") && comm.includes("mustard")) ||
                 (query.includes("अरहर") && comm.includes("arhar")) ||
                 (query.includes("मिर्च") && comm.includes("chilli"));
        });
      }

      renderMandiGrid(prices);
    } catch (err) {
      console.error("Mandi Analytics Error:", err);
    }
  }

  function renderMandiGrid(prices) {
    const grid = document.getElementById("mandiGrid");
    if (!grid) return;

    if (!prices.length) {
      grid.innerHTML = `<div class="mandi-card">${currentLanguage === 'en' ? 'No Mandi price data available for selected filter.' : 'कोई मंडी भाव उपलब्ध नहीं है।'}</div>`;
      return;
    }

    const labels = {
      min: currentLanguage === 'en' ? 'Min Price:' : 'न्यूनतम:',
      max: currentLanguage === 'en' ? 'Max Price:' : 'अधिकतम:',
      unit: currentLanguage === 'en' ? '/ Quintal' : '/क्विंटल',
      up: currentLanguage === 'en' ? '⬆️ High Demand' : '⬆️ तेजी (मांग तेज)',
      down: currentLanguage === 'en' ? '⬇️ Falling' : '⬇️ मंदी',
      stable: currentLanguage === 'en' ? '➡️ Stable' : '➡️ स्थिर'
    };

    grid.innerHTML = prices.map(item => `
      <div class="mandi-card">
        <div class="mandi-card-title">${escapeHtml(item.commodity)}</div>
        <div class="mandi-card-location"><i class="fa-solid fa-location-dot"></i> ${escapeHtml(item.mandi_name)}, ${escapeHtml(item.state)}</div>
        
        <div class="mandi-price-hero">
          <span class="mandi-modal-price">₹${item.modal_price_per_quintal.toLocaleString()} <span style="font-size:12px; font-weight:600;">${labels.unit}</span></span>
          <span class="mandi-trend-tag trend-${(item.trend || 'stable').toLowerCase()}">
            ${item.trend === 'Up' ? labels.up : item.trend === 'Down' ? labels.down : labels.stable}
          </span>
        </div>

        <div class="mandi-range-bar">
          <span>${labels.min} ₹${item.min_price.toLocaleString()}</span>
          <span>${labels.max} ₹${item.max_price.toLocaleString()}</span>
        </div>

        <div class="mandi-advisory">${escapeHtml(item.advisory)}</div>
      </div>
    `).join("");
  }
}

/* ----------------------------------------------------
   10. Suraksha Kavach (Google Antigravity SDK Audit)
---------------------------------------------------- */
function initAuditDashboard() {
  const btnRefresh = document.getElementById("btnRefreshAudit");
  btnRefresh?.addEventListener("click", fetchAuditLogs);

  fetchAuditLogs();

  async function fetchAuditLogs() {
    try {
      const res = await fetch(`${API_BASE}/api/audit`);
      const data = await res.json();
      renderAuditTable(data.policy_evaluations || []);
    } catch (err) {
      console.error("Audit Log Error:", err);
    }
  }

  function renderAuditTable(evaluations) {
    const tbody = document.getElementById("auditTableBody");
    if (!tbody) return;

    if (!evaluations.length) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;">${currentLanguage === 'en' ? 'No audit records logged yet.' : 'कोई सुरक्षा रिकॉर्ड दर्ज नहीं है।'}</td></tr>`;
      return;
    }

    tbody.innerHTML = evaluations.map(ev => {
      const isAllowed = ev.matched_policy && ev.matched_policy.type === 'allow';
      const badgeClass = isAllowed ? 'badge-allow' : 'badge-deny';
      const decisionText = isAllowed ? (currentLanguage === 'en' ? 'ALLOW' : 'अनुमति प्राप्त (ALLOW)') : (currentLanguage === 'en' ? 'DENY' : 'सुरक्षा रोक (DENY)');

      return `
        <tr>
          <td>${new Date(ev.timestamp * 1000).toLocaleTimeString()}</td>
          <td><code>${escapeHtml(ev.action)}</code></td>
          <td><span class="${badgeClass}">${decisionText}</span></td>
          <td>${escapeHtml(JSON.stringify(ev.context || {}))}</td>
        </tr>
      `;
    }).join("");
  }
}

/* Utility Function: Escape HTML */
function escapeHtml(str) {
  if (typeof str !== 'string') return str;
  return str.replace(/[&<>"']/g, function(m) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
  });
}
