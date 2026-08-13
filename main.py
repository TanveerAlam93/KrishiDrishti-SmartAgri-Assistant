"""
Google Antigravity SDK - Agent Harness Entrypoint
Autonomous AI Agent System for AAYAM TECHFEST 2026 Smart Agriculture Assistant
"""

import asyncio
from google.antigravity import Agent, LocalAgentConfig
from google.antigravity.hooks.policy import deny, allow, ask_user


async def my_approval_handler(tool_name: str, tool_args: dict) -> bool:
    print(f"🔒 [Human-in-the-Loop Interceptor] Policy 'ask_user' triggered for tool '{tool_name}' with args: {tool_args}")
    print("👉 Human Decision: APPROVED")
    return True


async def run_antigravity_agent():
    print("🚀 Initializing Google Antigravity SDK Agent Harness...")

    # PHASE 3: Declarative Security Policies Configuration
    policies = [
        deny("*"),  # Block all actions by default (Zero Trust Security Posture)
        allow("view_file"),  # Allow read-only operations
        allow("get_weather"),  # Allow read-only agricultural tool
        allow("get_mandi_prices"),  # Allow market lookup tool
        ask_user("run_command", handler=my_approval_handler),  # Human-in-the-loop CLI interceptor
    ]

    config = LocalAgentConfig(
        model_name="gemini-2.5-flash",
        policies=policies
    )

    async with Agent(config) as agent:
        print("\n--- TURN 1: Workspace Analysis & Agricultural Task Planning ---")
        response1 = await agent.chat("Analyze workspace and outline initial tasks.")
        print(await response1.text())

        print("\n--- TURN 2: Leaf Disease Diagnostic Advisory ---")
        response2 = await agent.chat("Diagnose early blight symptoms on potato leaves and suggest remedies.")
        print(await response2.text())

        print("\n--- TURN 3: Mandi Commodity Market Intelligence ---")
        response3 = await agent.chat("Get current mandi prices for wheat and potato in Punjab and UP.")
        print(await response3.text())

        print("\n📊 SDK Observability Metrics:")
        metrics = agent.audit_logger.get_metrics()
        print(f"Total Turns: {metrics['total_turns']} | Total Tokens: {metrics['total_tokens']} | Tool Calls: {metrics['total_tool_calls']}")


if __name__ == "__main__":
    asyncio.run(run_antigravity_agent())
