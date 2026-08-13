"""
Multi-Agent Orchestration framework for Google Antigravity SDK.
"""

from typing import Dict, Any, List, Optional, Callable
import asyncio


class SubAgent:
    def __init__(self, name: str, role: str, system_prompt: str, handler: Callable):
        self.name = name
        self.role = role
        self.system_prompt = system_prompt
        self.handler = handler

    async def execute_task(self, query: str, context: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        context = context or {}
        if asyncio.iscoroutinefunction(self.handler):
            res = await self.handler(query, context)
        else:
            res = self.handler(query, context)
        return {
            "sub_agent": self.name,
            "role": self.role,
            "result": res
        }


class MultiAgentOrchestrator:
    def __init__(self):
        self.sub_agents: Dict[str, SubAgent] = {}

    def register_sub_agent(self, name: str, role: str, system_prompt: str, handler: Callable) -> SubAgent:
        sub_agent = SubAgent(name, role, system_prompt, handler)
        self.sub_agents[name] = sub_agent
        return sub_agent

    async def dispatch(self, agent_name: str, query: str, context: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        if agent_name not in self.sub_agents:
            raise ValueError(f"SubAgent '{agent_name}' not registered in orchestrator.")
        return await self.sub_agents[agent_name].execute_task(query, context)

    async def dispatch_all(self, query: str, context: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        tasks = [agent.execute_task(query, context) for agent in self.sub_agents.values()]
        results = await asyncio.gather(*tasks)
        return {agent_name: res for agent_name, res in zip(self.sub_agents.keys(), results)}
