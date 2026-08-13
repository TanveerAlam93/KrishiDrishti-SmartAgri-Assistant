"""
Agro-Climatic Crop Recommendation Engine for Smart Agriculture Assistant.
Supports Jharkhand Agro-Climatic Zones & Indian Regions.
"""

from typing import List, Dict, Any
from pydantic import BaseModel


class CropRecommendationRequest(BaseModel):
    nitrogen: float = 90.0
    phosphorus: float = 40.0
    potassium: float = 40.0
    ph: float = 6.5
    rainfall_mm: float = 120.0
    temperature_c: float = 24.0
    state: str = "Jharkhand"
    season: str = "Rabi"


class CropOption(BaseModel):
    crop_name: str
    variety: str
    suitability_score: float
    expected_yield_q_ha: float
    estimated_profit_per_acre: str
    growth_duration_days: int
    water_requirement: str
    fertilizer_advice: str


class CropRecommender:
    CROP_DATABASE = [
        # --- JHARKHAND ---
        {
            "crop_name": "Mustard (सरसों - Yellow Mustard)",
            "variety": "Pusa Jaikisan / Pitambari",
            "state": "Jharkhand",
            "season": "Rabi",
            "opt_n": 60, "opt_p": 40, "opt_k": 40, "opt_ph": 6.5,
            "expected_yield_q_ha": 18.0,
            "estimated_profit_per_acre": "₹32,000 - ₹40,000",
            "growth_duration_days": 105,
            "water_requirement": "Low (2 Irrigations)",
            "fertilizer_advice": "Ideal for Jharkhand red plateau & laterite soils. Apply 60kg N, 40kg P2O5 + Sulfur (20kg/ha)."
        },
        {
            "crop_name": "Wheat (गेहूं - Irrigated)",
            "variety": "K 1006 / DBW 39 / Birsa Wheat 1",
            "state": "Jharkhand",
            "season": "Rabi",
            "opt_n": 100, "opt_p": 50, "opt_k": 40, "opt_ph": 6.5,
            "expected_yield_q_ha": 38.0,
            "estimated_profit_per_acre": "₹30,000 - ₹38,000",
            "growth_duration_days": 120,
            "water_requirement": "Medium (4 Irrigations)",
            "fertilizer_advice": "Apply balanced NPK (100:50:40 kg/ha). Ideal for Chota Nagpur plateau valleys."
        },
        {
            "crop_name": "Potato (आलू - Early & Main Rabi)",
            "variety": "Kufri Jyoti / Kufri Pokhraj",
            "state": "Jharkhand",
            "season": "Rabi",
            "opt_n": 120, "opt_p": 60, "opt_k": 80, "opt_ph": 6.0,
            "expected_yield_q_ha": 250.0,
            "estimated_profit_per_acre": "₹45,000 - ₹60,000",
            "growth_duration_days": 90,
            "water_requirement": "Medium to High (5-6 Irrigations)",
            "fertilizer_advice": "High Potassium demand. Apply Vermicompost (2 t/acre) + 120:60:80 kg NPK/ha."
        },
        {
            "crop_name": "Chickpea (चना - Desi Gram)",
            "variety": "Birsa Chana 3 / Radhey",
            "state": "Jharkhand",
            "season": "Rabi",
            "opt_n": 20, "opt_p": 45, "opt_k": 30, "opt_ph": 6.8,
            "expected_yield_q_ha": 16.0,
            "estimated_profit_per_acre": "₹28,000 - ₹35,000",
            "growth_duration_days": 110,
            "water_requirement": "Low (1-2 Irrigations)",
            "fertilizer_advice": "Excellent post-monsoon pulse crop. Seed treatment with Rhizobium + PSB bio-fertilizer."
        },
        {
            "crop_name": "Paddy (धान - Swarna)",
            "variety": "Swarna (MTU 7029) / Sahbhagi Dhan",
            "state": "Jharkhand",
            "season": "Kharif",
            "opt_n": 90, "opt_p": 40, "opt_k": 40, "opt_ph": 6.2,
            "expected_yield_q_ha": 45.0,
            "estimated_profit_per_acre": "₹38,000 - ₹46,000",
            "growth_duration_days": 130,
            "water_requirement": "High (Monsoon rainfed / bunded fields)",
            "fertilizer_advice": "Most popular Kharif crop in Ranchi, Hazaribagh & Santhal Pargana. Split Nitrogen in 3 doses."
        },
        {
            "crop_name": "Maize (मक्का - Hybrid Corn)",
            "variety": "Birsa Vikas Maize 2 / HQPM 1",
            "state": "Jharkhand",
            "season": "Kharif",
            "opt_n": 100, "opt_p": 50, "opt_k": 40, "opt_ph": 6.5,
            "expected_yield_q_ha": 40.0,
            "estimated_profit_per_acre": "₹30,000 - ₹38,000",
            "growth_duration_days": 95,
            "water_requirement": "Medium",
            "fertilizer_advice": "Highly suitable for Jharkhand upland soils (Tand lands). Requires good field drainage."
        },
        {
            "crop_name": "Arhar / Pigeonpea (अरहर)",
            "variety": "Birsa Arhar 1 / NDA 1",
            "state": "Jharkhand",
            "season": "Kharif",
            "opt_n": 25, "opt_p": 50, "opt_k": 30, "opt_ph": 6.5,
            "expected_yield_q_ha": 18.0,
            "estimated_profit_per_acre": "₹35,000 - ₹44,000",
            "growth_duration_days": 180,
            "water_requirement": "Low to Medium",
            "fertilizer_advice": "Drought-hardy long duration legume suitable for plateau slopes and ridge planting."
        },

        # --- PUNJAB ---
        {
            "crop_name": "Wheat (गेहूं - Irrigated)",
            "variety": "PBW 725 / HD 3086 / DBW 187",
            "state": "Punjab",
            "season": "Rabi",
            "opt_n": 120, "opt_p": 60, "opt_k": 40, "opt_ph": 7.2,
            "expected_yield_q_ha": 55.0,
            "estimated_profit_per_acre": "₹42,000 - ₹52,000",
            "growth_duration_days": 135,
            "water_requirement": "Medium to High (5-6 Irrigations)",
            "fertilizer_advice": "Apply 120kg N, 60kg P2O5, 40kg K2O per hectare with Zinc Sulfate."
        },
        {
            "crop_name": "Mustard (सरसों / Gobhi Sarson)",
            "variety": "GSC 7 / RLM 619",
            "state": "Punjab",
            "season": "Rabi",
            "opt_n": 80, "opt_p": 40, "opt_k": 30, "opt_ph": 7.0,
            "expected_yield_q_ha": 22.0,
            "estimated_profit_per_acre": "₹35,000 - ₹45,000",
            "growth_duration_days": 145,
            "water_requirement": "Low (3 Irrigations)",
            "fertilizer_advice": "Apply Sulfur @ 20 kg/ha for higher oil content."
        },
        {
            "crop_name": "Paddy / Basmati Rice (धान)",
            "variety": "PR 126 / Pusa Basmati 1121",
            "state": "Punjab",
            "season": "Kharif",
            "opt_n": 100, "opt_p": 30, "opt_k": 30, "opt_ph": 7.0,
            "expected_yield_q_ha": 65.0,
            "estimated_profit_per_acre": "₹48,000 - ₹62,000",
            "growth_duration_days": 120,
            "water_requirement": "High (Puddled Transplanting)",
            "fertilizer_advice": "Use tensiometer for scheduled water saving. Apply 100kg N + Zinc."
        },

        # --- UTTAR PRADESH ---
        {
            "crop_name": "Wheat (गेहूं)",
            "variety": "HD 2967 / DBW 222",
            "state": "Uttar Pradesh",
            "season": "Rabi",
            "opt_n": 120, "opt_p": 60, "opt_k": 40, "opt_ph": 7.0,
            "expected_yield_q_ha": 48.0,
            "estimated_profit_per_acre": "₹36,000 - ₹46,000",
            "growth_duration_days": 130,
            "water_requirement": "Medium (5 Irrigations)",
            "fertilizer_advice": "Optimal for Indo-Gangetic fertile alluvial soils."
        },
        {
            "crop_name": "Potato (आलू)",
            "variety": "Kufri Bahar / Kufri Garima",
            "state": "Uttar Pradesh",
            "season": "Rabi",
            "opt_n": 150, "opt_p": 80, "opt_k": 100, "opt_ph": 6.5,
            "expected_yield_q_ha": 300.0,
            "estimated_profit_per_acre": "₹50,000 - ₹70,000",
            "growth_duration_days": 100,
            "water_requirement": "High",
            "fertilizer_advice": "Heavy feeder of N & K. Apply 150kg N, 80kg P, 100kg K per hectare."
        },
        {
            "crop_name": "Paddy Rice (धान)",
            "variety": "NDR 359 / Sarjoo 52",
            "state": "Uttar Pradesh",
            "season": "Kharif",
            "opt_n": 100, "opt_p": 50, "opt_k": 40, "opt_ph": 6.8,
            "expected_yield_q_ha": 50.0,
            "estimated_profit_per_acre": "₹38,000 - ₹48,000",
            "growth_duration_days": 135,
            "water_requirement": "High",
            "fertilizer_advice": "Ideal for UP plains. Apply Neem-coated Urea."
        },

        # --- BIHAR ---
        {
            "crop_name": "Wheat (गेहूं)",
            "variety": "PBW 343 / HD 2733",
            "state": "Bihar",
            "season": "Rabi",
            "opt_n": 100, "opt_p": 50, "opt_k": 40, "opt_ph": 6.8,
            "expected_yield_q_ha": 42.0,
            "estimated_profit_per_acre": "₹32,000 - ₹42,000",
            "growth_duration_days": 125,
            "water_requirement": "Medium (4 Irrigations)",
            "fertilizer_advice": "Ideal for Bihar Gangetic plains. Ensure timely sowing in November."
        },
        {
            "crop_name": "Mustard (सरसों / राई)",
            "variety": "Rajendra Suflam / Varuna",
            "state": "Bihar",
            "season": "Rabi",
            "opt_n": 60, "opt_p": 40, "opt_k": 40, "opt_ph": 6.8,
            "expected_yield_q_ha": 16.0,
            "estimated_profit_per_acre": "₹30,000 - ₹38,000",
            "growth_duration_days": 110,
            "water_requirement": "Low (2 Irrigations)",
            "fertilizer_advice": "Requires 60kg N & 40kg P. Responds strongly to Sulfur."
        },
        {
            "crop_name": "Paddy (धान - Swarna Dhan)",
            "variety": "Rajendra Swarna / Swarna Sub-1",
            "state": "Bihar",
            "season": "Kharif",
            "opt_n": 90, "opt_p": 40, "opt_k": 40, "opt_ph": 6.5,
            "expected_yield_q_ha": 46.0,
            "estimated_profit_per_acre": "₹36,000 - ₹45,000",
            "growth_duration_days": 135,
            "water_requirement": "High (Submergence tolerant)",
            "fertilizer_advice": "Flood-tolerant variety suitable for North & South Bihar plains."
        }
    ]

    def recommend(self, req: CropRecommendationRequest) -> List[CropOption]:
        n, p, k, ph = req.nitrogen, req.phosphorus, req.potassium, req.ph
        req_state = req.state.lower()
        req_season = req.season.lower()

        matched_crops = []

        for crop in self.CROP_DATABASE:
            crop_state = crop["state"].lower()
            crop_season = crop["season"].lower()

            # Filter by season (Kharif / Rabi) and state
            state_match = (req_state in crop_state or crop_state in req_state or req_state == "all")
            season_match = (req_season in crop_season or crop_season in req_season or req_season == "all")

            if not season_match:
                continue

            # Calculate NPK Soil Match Score
            diff_n = abs(n - crop["opt_n"]) / max(crop["opt_n"], 10)
            diff_p = abs(p - crop["opt_p"]) / max(crop["opt_p"], 10)
            diff_k = abs(k - crop["opt_k"]) / max(crop["opt_k"], 10)

            penalty = 0.4 * diff_n + 0.3 * diff_p + 0.3 * diff_k
            if not state_match:
                penalty += 0.15

            score = round(max(0.65, min(0.98, 0.96 - (penalty * 0.25))), 2)

            matched_crops.append((score, CropOption(
                crop_name=crop["crop_name"],
                variety=crop["variety"],
                suitability_score=score,
                expected_yield_q_ha=crop["expected_yield_q_ha"],
                estimated_profit_per_acre=crop["estimated_profit_per_acre"],
                growth_duration_days=crop["growth_duration_days"],
                water_requirement=crop["water_requirement"],
                fertilizer_advice=crop["fertilizer_advice"]
            )))

        # Sort recommendations by suitability score descending
        matched_crops.sort(key=lambda x: x[0], reverse=True)
        results = [c[1] for c in matched_crops]

        # If no specific match found, return top 3 defaults
        if not results:
            results = [
                CropOption(
                    crop_name="Paddy (Swarna Rice)", variety="MTU 7029",
                    suitability_score=0.92, expected_yield_q_ha=45.0,
                    estimated_profit_per_acre="₹38,000 - ₹46,000", growth_duration_days=130,
                    water_requirement="High", fertilizer_advice="Apply balanced NPK fertilizer."
                ),
                CropOption(
                    crop_name="Mustard (Yellow Mustard)", variety="Pusa Jaikisan",
                    suitability_score=0.88, expected_yield_q_ha=18.0,
                    estimated_profit_per_acre="₹32,000 - ₹40,000", growth_duration_days=105,
                    water_requirement="Low", fertilizer_advice="Apply 60kg N, 40kg P + Sulfur."
                )
            ]

        return results[:4]
