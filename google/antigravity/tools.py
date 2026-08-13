"""
Tool registration and management system for Google Antigravity SDK.
"""

import inspect
import asyncio
from typing import Callable, Dict, Any, List, Optional


class Tool:
    def __init__(self, name: str, description: str, func: Callable, doc_schema: Dict[str, Any]):
        self.name = name
        self.description = description
        self.func = func
        self.doc_schema = doc_schema

    async def execute(self, **kwargs) -> Any:
        if inspect.iscoroutinefunction(self.func):
            return await self.func(**kwargs)
        return self.func(**kwargs)


class ToolRegistry:
    def __init__(self):
        self._tools: Dict[str, Tool] = {}

    def register(self, name_or_func=None, description: Optional[str] = None):
        """
        Can be used as @registry.register or @registry.register(name="foo", description="bar")
        """
        def decorator(func: Callable):
            name = func.__name__
            desc = description or func.__doc__ or "Custom tool function"
            
            sig = inspect.signature(func)
            params = {}
            for param_name, param in sig.parameters.items():
                params[param_name] = {
                    "type": str(param.annotation) if param.annotation != inspect.Parameter.empty else "Any",
                    "default": None if param.default == inspect.Parameter.empty else str(param.default)
                }

            tool_obj = Tool(
                name=name,
                description=desc.strip(),
                func=func,
                doc_schema={"name": name, "description": desc.strip(), "parameters": params}
            )
            self._tools[name] = tool_obj
            return func

        if callable(name_or_func):
            return decorator(name_or_func)
        return decorator

    def get_tool(self, name: str) -> Optional[Tool]:
        return self._tools.get(name)

    def list_tools(self) -> List[Dict[str, Any]]:
        return [tool.doc_schema for tool in self._tools.values()]


# Global default registry
default_registry = ToolRegistry()


def tool(name_or_func=None, description: Optional[str] = None):
    return default_registry.register(name_or_func, description)
