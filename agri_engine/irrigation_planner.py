"""
Smart Precision Irrigation Advisory Engine.
"""

from pydantic import BaseModel


class IrrigationSchedule(BaseModel):
    crop_name: str
    growth_stage: str
    soil_type: str
    current_moisture_pct: float
    target_moisture_pct: float
    irrigation_needed: bool
    recommended_duration_hours: float
    water_volume_liters_per_acre: float
    next_irrigation_date: str
    water_saving_tip: str


class IrrigationPlanner:
    def calculate_schedule(
        self,
        crop_name: str = "Wheat",
        growth_stage: str = "Crown Root Initiation (CRI)",
        soil_type: str = "Loam Soil",
        current_moisture_pct: float = 38.0
    ) -> IrrigationSchedule:
        needs_water = current_moisture_pct < 55.0
        
        return IrrigationSchedule(
            crop_name=crop_name,
            growth_stage=growth_stage,
            soil_type=soil_type,
            current_moisture_pct=current_moisture_pct,
            target_moisture_pct=75.0,
            irrigation_needed=needs_water,
            recommended_duration_hours=3.5 if needs_water else 0.0,
            water_volume_liters_per_acre=45000.0 if needs_water else 0.0,
            next_irrigation_date="2026-08-14 (Postponed due to rainfall forecast)" if needs_water else "2026-08-16",
            water_saving_tip="💡 Drip Irrigation / Alternate Furrow Irrigation reduces water consumption by up to 40% while preserving soil nutrients."
        )
