"""
Comprehensive Test Suite for Google Antigravity SDK and Smart Agriculture Assistant.
"""

import pytest
import asyncio
from fastapi.testclient import TestClient

from google.antigravity import Agent, LocalAgentConfig, tool
from google.antigravity.hooks.policy import deny, allow, ask_user, PolicyEngine
from agri_engine import (
    LeafDiseaseDetector,
    CropRecommender,
    WeatherAdvisor,
    IrrigationPlanner,
    MandiAnalytics,
    MultilingualTranslator,
)
from agri_engine.crop_recommender import CropRecommendationRequest
from app import app


def test_antigravity_sdk_agent_basic():
    async def _run():
        config = LocalAgentConfig(model_name="gemini-2.5-flash")
        async with Agent(config) as agent:
            response = await agent.chat("Analyze workspace and outline initial tasks.")
            text = str(response.text)
            assert len(text) > 0
            assert "KrishiDrishti" in text or "कृषिदृष्टि" in text or "Google Antigravity" in text or "tasks" in text.lower()
    asyncio.run(_run())


def test_declarative_policy_engine():
    async def _run():
        rules = [
            deny("*"),
            allow("get_weather"),
        ]
        engine = PolicyEngine(rules=rules)

        # Test denied tool
        decision1 = await engine.evaluate("run_command", {"cmd": "ls"})
        assert decision1["allowed"] is False
        assert decision1["action"] == "deny"

        # Test allowed tool
        decision2 = await engine.evaluate("get_weather", {"location": "Jharkhand"})
        assert decision2["allowed"] is True
        assert decision2["action"] == "allow"
    asyncio.run(_run())


def test_leaf_disease_detector():
    detector = LeafDiseaseDetector()

    # Test sample diagnosis
    diag0 = detector.diagnose_image(sample_id=0)
    assert "Potato" in diag0.crop_name
    assert "Blight" in diag0.disease_name
    assert diag0.confidence > 0.8
    assert len(diag0.organic_treatment) > 0

    # Test healthy sample
    diag_healthy = detector.diagnose_image(sample_id=3)
    assert diag_healthy.is_healthy is True

    # Test custom uploaded leaf image bytes
    with open("static/samples/tomato_leaf_mold.png", "rb") as f:
        custom_bytes = f.read()
    diag_custom = detector.diagnose_image(image_data=custom_bytes)
    assert diag_custom.crop_name is not None
    assert diag_custom.disease_name is not None
    assert diag_custom.confidence > 0.5


def test_crop_recommender():
    recommender = CropRecommender()
    req = CropRecommendationRequest(state="Jharkhand", season="Rabi", nitrogen=100.0, phosphorus=50.0)
    recs = recommender.recommend(req)
    assert len(recs) > 0
    crop_names = [r.crop_name for r in recs]
    assert any("Mustard" in name or "Wheat" in name for name in crop_names)
    assert recs[0].suitability_score > 0.5


def test_weather_advisor():
    advisor = WeatherAdvisor()
    report = advisor.get_weather("Ranchi, Jharkhand")
    assert report.location == "Ranchi, Jharkhand"
    assert len(report.forecast_7days) == 7
    assert report.extreme_alert is True


def test_mandi_analytics():
    mandi = MandiAnalytics()
    prices = mandi.get_prices("Jharkhand")
    assert len(prices) > 0
    assert prices[0].state == "Jharkhand"


def test_multilingual_translator():
    translator = MultilingualTranslator()
    khr = translator.get_translations("khr")
    assert "किसान" in khr["app_title"] or "कृषिदृष्टि" in khr["app_title"]


def test_fastapi_endpoints():
    client = TestClient(app)

    # Test Root endpoint
    res_root = client.get("/")
    assert res_root.status_code == 200
    assert "KrishiDrishti" in res_root.text

    # Test Weather API
    res_weather = client.get("/api/weather?location=Ranchi")
    assert res_weather.status_code == 200
    assert "Ranchi" in res_weather.json()["location"]

    # Test Mandi API (Jharkhand)
    res_mandi = client.get("/api/mandi?state=Jharkhand")
    assert res_mandi.status_code == 200
    assert len(res_mandi.json()["prices"]) >= 5
    assert res_mandi.json()["prices"][0]["state"] == "Jharkhand"

    # Test Audit API
    res_audit = client.get("/api/audit")
    assert res_audit.status_code == 200
    assert "metrics" in res_audit.json()
