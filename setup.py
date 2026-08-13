from setuptools import setup, find_packages

setup(
    name="google-antigravity",
    version="1.0.0",
    description="Google Antigravity SDK - Autonomous AI Agent System for AAYAM TECHFEST 2026",
    packages=find_packages(),
    namespace_packages=['google'],
    install_requires=[
        "fastapi",
        "uvicorn",
        "pydantic",
        "pillow",
        "requests",
    ],
)
