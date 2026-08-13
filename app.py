"""
FastAPI Server Gateway for Autonomous AI Agent System & Smart Agriculture Assistant
Powered by Google Antigravity SDK • Jharkhand & All-India Edition
"""

import os
import asyncio
from typing import Optional, Dict, Any, List
from fastapi import FastAPI, UploadFile, File, Form, Query, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from google.antigravity import Agent, LocalAgentConfig
from google.antigravity.hooks.policy import deny, allow, ask_user
from agri_engine import (
    LeafDiseaseDetector,
    CropRecommender,
    WeatherAdvisor,
    IrrigationPlanner,
    MandiAnalytics,
    MultilingualTranslator,
)
from agri_engine.crop_recommender import CropRecommendationRequest

from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    await global_agent.initialize()
    yield

app = FastAPI(
    title="KrishiDrishti — Simple Farmer Assistant (Google Antigravity SDK)",
    version="2.0.0",
    description="AAYAM TECHFEST 2026 Autonomous AI Agent System",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Set the Gemini API key in the environment for the Antigravity Agent and Vision system
os.environ["GEMINI_API_KEY"] = os.environ.get("GEMINI_API_KEY", "AQ.Ab8RN6LbKYjnPQYWfIO3AMw-qDsWV0AH4-IEZNoupJ5BX-Zmpg")

# Initialize Domain Engines
disease_detector = LeafDiseaseDetector()
crop_recommender = CropRecommender()
weather_advisor = WeatherAdvisor()
irrigation_planner = IrrigationPlanner()
mandi_analytics = MandiAnalytics()
translator = MultilingualTranslator()

# Global Agent Instance with Antigravity Safety Policies
policies = [
    deny("*"),  # Deny by default
    allow("view_file"),
    allow("get_weather"),
    allow("get_mandi_prices"),
    allow("diagnose_leaf"),
    allow("crop_recommendation"),
    ask_user("run_command", handler=None),
]

agent_config = LocalAgentConfig(
    model_name="gemini-3.5-flash",
    api_key=os.environ.get("GEMINI_API_KEY", "AQ.Ab8RN6LbKYjnPQYWfIO3AMw-qDsWV0AH4-IEZNoupJ5BX-Zmpg"),
    policies=policies
)
global_agent = Agent(config=agent_config)


# Request Schemas
class ChatRequest(BaseModel):
    prompt: str
    language: str = "en"
    tool_name: Optional[str] = None
    tool_args: Optional[Dict[str, Any]] = None


class IrrigationRequest(BaseModel):
    crop_name: str = "Paddy (Swarna)"
    growth_stage: str = "Tillering Stage"
    soil_type: str = "Red Loamy Soil (Jharkhand)"
    current_moisture_pct: float = 38.0


# Endpoints
@app.post("/api/chat")
async def api_chat(req: ChatRequest):
    context = {"language": req.language}
    if req.tool_name:
        context["tool_name"] = req.tool_name
        context["tool_args"] = req.tool_args or {}

    # Instruct Gemini to reply in the farmer's selected language
    lang_names = {
        "hi": "Hindi (हिंदी)",
        "khr": "Khortha (खोरठा)",
        "nag": "Nagpuri (नागपुरी)",
        "sat": "Santhali (ᱥᱟᱱᱛᱟᱲི)",
        "en": "English",
        "pa": "Punjabi (ਪੰਜਾਬੀ)",
        "mr": "Marathi (मराठी)",
        "gu": "Gujarati (ગુજરાતી)",
        "te": "Telugu (తెలుగు)",
        "ta": "Tamil (தமிழ்)"
    }
    lang_name = lang_names.get(req.language, "Hindi")
    
    # We prefix the user's prompt to instruct the agent on language constraints
    system_prompt = f"[Target Language: {lang_name}] Please respond to the user's question in the {lang_name} language. User prompt: {req.prompt}"

    response = await global_agent.chat(system_prompt, context=context)
    res_text = str(response.text)
    
    return {
        "response": res_text,
        "thinking_trace": response.thinking_trace,
        "tools_used": response.tools_used,
        "metrics": global_agent.audit_logger.get_metrics(),
        "audit_logs": global_agent.policy_engine.audit_log[-5:]
    }


def to_dict(obj):
    if hasattr(obj, "model_dump"):
        return obj.model_dump()
    return obj.dict()


@app.post("/api/disease/diagnose")
async def api_diagnose_leaf(
    image: Optional[UploadFile] = File(None),
    sample_id: Optional[int] = Form(None),
    format: Optional[str] = Query(None)
):
    image_bytes = None
    if image:
        image_bytes = await image.read()
    
    diagnosis = disease_detector.diagnose_image(image_bytes, sample_id=sample_id)
    await global_agent.policy_engine.evaluate("diagnose_leaf", {"crop": diagnosis.crop_name})
    
    if format == "strict":
        return diagnosis.to_strict_json()
        
    res_data = to_dict(diagnosis)
    strict_data = diagnosis.to_strict_json()
    if isinstance(strict_data, dict) and "error" not in strict_data:
        for k, v in strict_data.items():
            if k not in res_data or not res_data[k]:
                res_data[k] = v
    return res_data


@app.post("/api/crop/recommend")
async def api_recommend_crops(req: CropRecommendationRequest):
    recommendations = crop_recommender.recommend(req)
    await global_agent.policy_engine.evaluate("crop_recommendation", to_dict(req))
    return {"recommendations": [to_dict(rec) for rec in recommendations]}


WEATHER_CACHE = {}
MANDI_CACHE = {}

@app.get("/api/weather")
async def api_get_weather(location: str = Query("Ranchi, Jharkhand")):
    if location in WEATHER_CACHE:
        return WEATHER_CACHE[location]
    report = weather_advisor.get_weather(location)
    await global_agent.policy_engine.evaluate("get_weather", {"location": location})
    res_data = to_dict(report)
    WEATHER_CACHE[location] = res_data
    return res_data


@app.get("/api/mandi")
async def api_get_mandi_prices(state: str = Query("Jharkhand")):
    if state in MANDI_CACHE:
        return MANDI_CACHE[state]
    prices = mandi_analytics.get_prices(state_filter=state)
    await global_agent.policy_engine.evaluate("get_mandi_prices", {"state": state})
    res_data = {"prices": [to_dict(p) for p in prices]}
    MANDI_CACHE[state] = res_data
    return res_data


@app.post("/api/irrigation")
async def api_irrigation_planner(req: IrrigationRequest):
    schedule = irrigation_planner.calculate_schedule(
        crop_name=req.crop_name,
        growth_stage=req.growth_stage,
        soil_type=req.soil_type,
        current_moisture_pct=req.current_moisture_pct
    )
    return to_dict(schedule)


@app.get("/api/audit")
async def api_get_audit():
    return {
        "metrics": global_agent.audit_logger.get_metrics(),
        "turns": global_agent.audit_logger.turns,
        "thinking_traces": global_agent.audit_logger.thinking_traces,
        "policy_evaluations": global_agent.policy_engine.audit_log,
        "active_policies": [
            {"action": r.action, "tool_pattern": r.tool_pattern}
            for r in global_agent.policy_engine.rules
        ]
    }


@app.get("/api/translate")
async def api_get_translation(lang: str = Query("en")):
    return translator.get_translations(lang)


# Mount Static Files
os.makedirs("static", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/")
async def root():
    with open("static/index.html", "r", encoding="utf-8") as f:
        html_content = f.read()
    return HTMLResponse(content=html_content)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
