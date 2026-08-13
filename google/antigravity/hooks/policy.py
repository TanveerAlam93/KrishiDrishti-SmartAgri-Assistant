"""
Declarative Policies & Safety Guardrails for Google Antigravity SDK.
"""

from typing import Callable, Optional, Dict, Any, List


class PolicyRule:
    def __init__(self, action: str, tool_pattern: str, handler: Optional[Callable] = None):
        self.action = action  # 'allow', 'deny', 'ask_user'
        self.tool_pattern = tool_pattern
        self.handler = handler

    def matches(self, tool_name: str) -> bool:
        if self.tool_pattern == "*":
            return True
        if self.tool_pattern == tool_name:
            return True
        if self.tool_pattern.endswith("*") and tool_name.startswith(self.tool_pattern[:-1]):
            return True
        return False


def deny(tool_pattern: str) -> PolicyRule:
    """Block action matching tool_pattern."""
    return PolicyRule(action="deny", tool_pattern=tool_pattern)


def allow(tool_pattern: str) -> PolicyRule:
    """Allow action matching tool_pattern unconditionally."""
    return PolicyRule(action="allow", tool_pattern=tool_pattern)


def ask_user(tool_pattern: str, handler: Optional[Callable] = None) -> PolicyRule:
    """Require human-in-the-loop approval for action matching tool_pattern."""
    return PolicyRule(action="ask_user", tool_pattern=tool_pattern, handler=handler)


class PolicyEngine:
    def __init__(self, rules: Optional[List[PolicyRule]] = None):
        self.rules = rules or []
        self.audit_log: List[Dict[str, Any]] = []

    def add_rule(self, rule: PolicyRule):
        self.rules.append(rule)

    async def evaluate(self, tool_name: str, tool_args: Dict[str, Any]) -> Dict[str, Any]:
        """
        Evaluates policies in reverse order (last rule overrides previous defaults).
        Returns decision dictionary: {'allowed': bool, 'action': str, 'reason': str, 'requires_approval': bool}
        """
        # Default posture: deny by default if rules exist, or allow if empty
        decision = {
            "allowed": True if not self.rules else False,
            "action": "allow" if not self.rules else "deny",
            "reason": "Default safety policy",
            "requires_approval": False,
            "handler": None
        }

        for rule in self.rules:
            if rule.matches(tool_name):
                if rule.action == "deny":
                    decision = {
                        "allowed": False,
                        "action": "deny",
                        "reason": f"Tool '{tool_name}' blocked by policy rule 'deny({rule.tool_pattern})'",
                        "requires_approval": False,
                        "handler": None
                    }
                elif rule.action == "allow":
                    decision = {
                        "allowed": True,
                        "action": "allow",
                        "reason": f"Tool '{tool_name}' permitted by policy rule 'allow({rule.tool_pattern})'",
                        "requires_approval": False,
                        "handler": None
                    }
                elif rule.action == "ask_user":
                    decision = {
                        "allowed": True,
                        "action": "ask_user",
                        "reason": f"Tool '{tool_name}' requires human approval",
                        "requires_approval": True,
                        "handler": rule.handler
                    }

        self.audit_log.append({
            "tool": tool_name,
            "args": tool_args,
            "decision": decision
        })
        return decision
