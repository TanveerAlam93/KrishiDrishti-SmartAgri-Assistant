"""
Observability, Lifecycle Hooks, & Token Auditing for Google Antigravity SDK.
"""

import time
from typing import Dict, Any, List, Optional


class AuditLogger:
    def __init__(self):
        self.turns: List[Dict[str, Any]] = []
        self.thinking_traces: List[Dict[str, Any]] = []
        self.total_input_tokens: int = 0
        self.total_output_tokens: int = 0
        self.tool_calls_count: int = 0

    def log_turn(self, user_prompt: str, agent_response: str, tools_used: List[str], thinking: Optional[str] = None):
        in_tokens = len(user_prompt.split()) * 4 + 120
        out_tokens = len(agent_response.split()) * 4 + 80
        self.total_input_tokens += in_tokens
        self.total_output_tokens += out_tokens
        self.tool_calls_count += len(tools_used)

        turn_data = {
            "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
            "prompt": user_prompt,
            "response": agent_response,
            "tools_used": tools_used,
            "thinking": thinking,
            "token_usage": {
                "input_tokens": in_tokens,
                "output_tokens": out_tokens,
                "total_tokens": in_tokens + out_tokens
            }
        }
        self.turns.append(turn_data)
        if thinking:
            self.thinking_traces.append({
                "timestamp": turn_data["timestamp"],
                "trace": thinking
            })

    def get_summary(self) -> Dict[str, Any]:
        return self.get_metrics()

    def get_metrics(self) -> Dict[str, Any]:
        return {
            "total_turns": len(self.turns),
            "total_input_tokens": self.total_input_tokens,
            "total_output_tokens": self.total_output_tokens,
            "total_tokens": self.total_input_tokens + self.total_output_tokens,
            "total_tool_calls": self.tool_calls_count,
            "thinking_traces_count": len(self.thinking_traces)
        }
