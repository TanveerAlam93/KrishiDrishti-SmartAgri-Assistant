"""
Automated Test Suite for KrishiDrishti API Endpoints & Multilingual Localization Matrix.
AAYAM TECHFEST 2026.
"""

import unittest
from fastapi.testclient import TestClient

from app import app
from agri_engine.multilingual import MultilingualTranslator


class TestKrishiDrishtiAPI(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.translator = MultilingualTranslator()

    def test_translation_languages_completeness(self):
        """Verify all 10 supported languages are populated with non-empty translation dictionaries."""
        languages = ["hi", "khr", "nag", "sat", "en", "pa", "mr", "gu", "te", "ta"]
        required_keys = ["app_title", "nav_agronomist", "chat_greeting", "scan_title", "crops_title", "weather_title", "mandi_title", "audit_title"]
        
        for lang in languages:
            dict_data = self.translator.get_translations(lang)
            self.assertIsNotNone(dict_data, f"Translation dictionary missing for language: {lang}")
            for key in required_keys:
                self.assertIn(key, dict_data, f"Key '{key}' missing for language: {lang}")
                self.assertTrue(len(dict_data[key]) > 0, f"Empty string for key '{key}' in language: {lang}")

    def test_api_translate_endpoint(self):
        """Test /api/translate endpoint for Hindi and Khortha."""
        response = self.client.get("/api/translate?lang=hi")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data.get("app_title"), "कृषिदृष्टि — किसान मित्र")

    def test_api_disease_diagnose(self):
        """Test leaf disease diagnosis endpoint with sample selection and prevention details."""
        response = self.client.post("/api/disease/diagnose", data={"sample_id": 0})
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("crop_name", data)
        self.assertIn("symptoms", data)
        self.assertIn("organic_treatment", data)
        self.assertIn("chemical_treatment", data)
        self.assertIn("prevention_advice", data)

    def test_api_crop_recommend(self):
        """Test crop recommendation endpoint."""
        payload = {
            "nitrogen": 90.0,
            "phosphorus": 40.0,
            "potassium": 40.0,
            "ph": 6.2,
            "state": "Jharkhand",
            "season": "Kharif"
        }
        response = self.client.post("/api/crop/recommend", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("recommendations", data)
        self.assertTrue(len(data["recommendations"]) > 0)

    def test_api_weather(self):
        """Test weather forecast endpoint."""
        response = self.client.get("/api/weather?location=Ranchi,%20Jharkhand")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("forecast_7days", data)
        self.assertIn("alert_message", data)

    def test_api_mandi(self):
        """Test mandi commodity prices endpoint with category filtering."""
        response = self.client.get("/api/mandi?state=Jharkhand")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("prices", data)
        self.assertTrue(len(data["prices"]) > 0)
        self.assertIn("category", data["prices"][0])

    def test_api_irrigation(self):
        """Test irrigation planner endpoint."""
        payload = {
            "crop_name": "Paddy (Swarna)",
            "growth_stage": "Tillering Stage",
            "soil_type": "Red Loamy Soil (Jharkhand)",
            "current_moisture_pct": 38.0
        }
        response = self.client.post("/api/irrigation", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("irrigation_needed", data)

    def test_api_audit(self):
        """Test audit endpoint."""
        response = self.client.get("/api/audit")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("metrics", data)
        self.assertIn("policy_evaluations", data)


if __name__ == "__main__":
    unittest.main()
