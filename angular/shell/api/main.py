import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uuid

app = FastAPI()

cors_origins = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(CORSMiddleware, allow_origins=cors_origins, allow_methods=["*"], allow_headers=["*"])

AUTH_USERNAME = os.getenv("AUTH_USERNAME", "alice")
AUTH_PASSWORD = os.getenv("AUTH_PASSWORD", "pass")
JWT_SECRET = os.getenv("JWT_SECRET", "change-me-in-production")

users = {AUTH_USERNAME: {"name": "Alice", "role": "admin", "id": "usr_1"}}
remotes = [
    {"key": "mfeDashboard", "name": "Dashboard", "url": os.getenv("ANGULAR_DASHBOARD_URL", "http://localhost:4101/remoteEntry.json")},
    {"key": "mfeSettings", "name": "Settings", "url": os.getenv("ANGULAR_SETTINGS_URL", "http://localhost:4102/remoteEntry.json")},
]

class LoginBody(BaseModel):
    username: str
    password: str

@app.post("/api/login")
def login(body: LoginBody):
    if body.password != AUTH_PASSWORD:
        return {"error": "Invalid credentials"}, 401
    user = users.get(body.username)
    if not user:
        return {"error": "Invalid credentials"}, 401
    return {"token": f"{JWT_SECRET}_{uuid.uuid4().hex}", "user": user}

@app.get("/api/me")
def me():
    user = users.get(AUTH_USERNAME)
    return {"user": user} if user else {"user": None}

@app.get("/api/remotes")
def list_remotes():
    return remotes

@app.get("/health")
def health():
    return "OK"
