"""
Configuration models for Google Antigravity SDK.
"""

import os
from typing import List, Dict, Any, Optional, Callable
from pydantic import BaseModel, Field


class LocalAgentConfig(BaseModel):
    model_name: str = Field(default="gemini-2.5-flash", description="Target Gemini model")
    api_key: Optional[str] = Field(default_factory=lambda: os.getenv("GEMINI_API_KEY", ""))
    use_vertex_ai: bool = Field(default_factory=lambda: os.getenv("GOOGLE_GENAI_USE_VERTEXAI", "False").lower() in ("true", "1"))
    gcp_project: Optional[str] = Field(default_factory=lambda: os.getenv("GOOGLE_CLOUD_PROJECT", ""))
    system_instruction: str = Field(
        default=(
            "You are KrishiDrishti AI, an autonomous Smart Agriculture Assistant "
            "powered by Google Antigravity SDK for AAYAM TECHFEST 2026. "
            "Help farmers optimize crop recommendations, diagnose plant diseases, evaluate irrigation, "
            "track mandi market prices, and deliver actionable agricultural advisories."
        )
    )
    policies: List[Any] = Field(default_factory=list)
    approval_handlers: Dict[str, Callable] = Field(default_factory=dict)
    enable_thinking_trace: bool = Field(default=True)
    max_turns: int = Field(default=10)

    class Config:
        arbitrary_types_allowed = True
