"""
Mandi Commodity Prices & Market Analytics Engine.
Includes Jharkhand State Mandis (Ranchi, Hazaribagh, Dhanbad, Deoghar, Jamshedpur) and National Benchmarks.
Categorized into Cereals, Vegetables, Pulses & Oilseeds, Cash Crops.
"""

from typing import List, Dict, Any, Optional
from pydantic import BaseModel


class MandiPriceItem(BaseModel):
    commodity: str
    category: str  # cereals, vegetables, pulses_oilseeds, cash_crops
    mandi_name: str
    state: str
    modal_price_per_quintal: float
    min_price: float
    max_price: float
    price_change_today: float
    trend: str  # Up, Down, Stable
    advisory: str


class MandiAnalytics:
    DATA = [
        # Jharkhand Mandis (Cereals & Grains)
        MandiPriceItem(
            commodity="Paddy (Swarna / MTU 7029)",
            category="cereals",
            mandi_name="Ranchi Mandi (Pandra)",
            state="Jharkhand",
            modal_price_per_quintal=2250.0,
            min_price=2100.0,
            max_price=2380.0,
            price_change_today=40.0,
            trend="Up",
            advisory="📈 High demand from local rice mills in Ranchi & Ramgarh. Excellent time to sell."
        ),
        MandiPriceItem(
            commodity="Maize (Hybrid)",
            category="cereals",
            mandi_name="Hazaribagh Mandi",
            state="Jharkhand",
            modal_price_per_quintal=2100.0,
            min_price=1980.0,
            max_price=2200.0,
            price_change_today=25.0,
            trend="Up",
            advisory="📈 Steady procurement for poultry feed manufacturing."
        ),
        MandiPriceItem(
            commodity="Wheat (K 1006 / Desi)",
            category="cereals",
            mandi_name="Ranchi Mandi (Pandra)",
            state="Jharkhand",
            modal_price_per_quintal=2320.0,
            min_price=2200.0,
            max_price=2450.0,
            price_change_today=30.0,
            trend="Up",
            advisory="📈 Flour mill procurement driving strong prices in Chota Nagpur."
        ),

        # Vegetables & Roots
        MandiPriceItem(
            commodity="Tomato (Desi / Hybrid)",
            category="vegetables",
            mandi_name="Dhanbad Mandi",
            state="Jharkhand",
            modal_price_per_quintal=2400.0,
            min_price=2200.0,
            max_price=2600.0,
            price_change_today=60.0,
            trend="Up",
            advisory="🚀 Retail demand high in Dhanbad & Bokaro urban areas."
        ),
        MandiPriceItem(
            commodity="Potato (Kufri Jyoti)",
            category="vegetables",
            mandi_name="Deoghar Mandi",
            state="Jharkhand",
            modal_price_per_quintal=1780.0,
            min_price=1650.0,
            max_price=1880.0,
            price_change_today=-10.0,
            trend="Stable",
            advisory="Cold storage stocks full. Prices stable across Santhal Pargana."
        ),
        MandiPriceItem(
            commodity="Brinjal (Eggplant Local)",
            category="vegetables",
            mandi_name="Ranchi Mandi (Pandra)",
            state="Jharkhand",
            modal_price_per_quintal=1950.0,
            min_price=1800.0,
            max_price=2100.0,
            price_change_today=15.0,
            trend="Up",
            advisory="📈 Daily local vegetable market demand active."
        ),
        MandiPriceItem(
            commodity="Green Chilli (Desi)",
            category="vegetables",
            mandi_name="Jamshedpur Mandi",
            state="Jharkhand",
            modal_price_per_quintal=3800.0,
            min_price=3500.0,
            max_price=4100.0,
            price_change_today=100.0,
            trend="Up",
            advisory="🌶️ High festive and hotel demand in Kolhan region."
        ),
        MandiPriceItem(
            commodity="Onion (Nashik Red)",
            category="vegetables",
            mandi_name="Ranchi Mandi (Pandra)",
            state="Jharkhand",
            modal_price_per_quintal=2200.0,
            min_price=2050.0,
            max_price=2350.0,
            price_change_today=0.0,
            trend="Stable",
            advisory="Steady wholesale supply arriving from Maharashtra."
        ),

        # Pulses & Oilseeds
        MandiPriceItem(
            commodity="Mustard (Yellow)",
            category="pulses_oilseeds",
            mandi_name="Jamshedpur Mandi",
            state="Jharkhand",
            modal_price_per_quintal=5600.0,
            min_price=5300.0,
            max_price=5800.0,
            price_change_today=75.0,
            trend="Up",
            advisory="📈 Strong oil mill demand in Kolhan division."
        ),
        MandiPriceItem(
            commodity="Arhar / Pigeonpea (Birsa 1)",
            category="pulses_oilseeds",
            mandi_name="Ranchi Mandi (Pandra)",
            state="Jharkhand",
            modal_price_per_quintal=6800.0,
            min_price=6500.0,
            max_price=7100.0,
            price_change_today=120.0,
            trend="Up",
            advisory="📈 Pulse mill demand remains strong across Jharkhand."
        ),
        MandiPriceItem(
            commodity="Chickpea (Desi Gram)",
            category="pulses_oilseeds",
            mandi_name="Hazaribagh Mandi",
            state="Jharkhand",
            modal_price_per_quintal=5400.0,
            min_price=5150.0,
            max_price=5650.0,
            price_change_today=50.0,
            trend="Up",
            advisory="📈 Dal mill demand steady."
        ),

        # Cash & Fibre Crops
        MandiPriceItem(
            commodity="Cotton (Medium Staple)",
            category="cash_crops",
            mandi_name="Rajkot Mandi",
            state="Gujarat",
            modal_price_per_quintal=7420.0,
            min_price=7200.0,
            max_price=7600.0,
            price_change_today=50.0,
            trend="Up",
            advisory="Export interest strong."
        ),
        MandiPriceItem(
            commodity="Jute (TD-5)",
            category="cash_crops",
            mandi_name="Kolkata Mandi",
            state="West Bengal",
            modal_price_per_quintal=5150.0,
            min_price=4900.0,
            max_price=5350.0,
            price_change_today=40.0,
            trend="Up",
            advisory="Government packaging mill procurement active."
        ),
        MandiPriceItem(
            commodity="Sugarcane (CO 0238)",
            category="cash_crops",
            mandi_name="Meerut Mandi",
            state="Uttar Pradesh",
            modal_price_per_quintal=385.0,
            min_price=370.0,
            max_price=400.0,
            price_change_today=5.0,
            trend="Up",
            advisory="Sugar mill crushing season active."
        )
    ]

    def get_prices(self, state_filter: str = "All", category_filter: str = "all") -> List[MandiPriceItem]:
        res = self.DATA
        if state_filter and state_filter != "All":
            res = [item for item in res if item.state.lower() == state_filter.lower()]
        if category_filter and category_filter != "all":
            res = [item for item in res if item.category.lower() == category_filter.lower()]
        return res

    def get_crop_price_by_name(self, crop_name: str) -> Optional[MandiPriceItem]:
        q = crop_name.lower()
        for item in self.DATA:
            if q in item.commodity.lower() or item.commodity.lower() in q:
                return item
        return None
