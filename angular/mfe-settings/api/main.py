import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import threading, time, requests

app = FastAPI()

cors_origins = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(CORSMiddleware, allow_origins=cors_origins, allow_methods=["*"], allow_headers=["*"])

REGISTRY_URL = os.getenv("REGISTRY_URL", "http://angular-shell:80/api/registry")
SERVICE = {
    "name": os.getenv("SERVICE_NAME", "settings"),
    "url": os.getenv("ANGULAR_SETTINGS_SELF", "http://angular-settings:80"),
    "apiPrefix": os.getenv("SERVICE_API_PREFIX", "/api/settings"),
    "uiUrl": os.getenv("ANGULAR_SETTINGS_URL", "http://localhost:4102/remoteEntry.json"),
}

def register():
    try: requests.post(f"{REGISTRY_URL}/register", json=SERVICE, timeout=2)
    except: pass

def heartbeat_loop():
    while True:
        try: requests.post(f"{REGISTRY_URL}/heartbeat/{SERVICE['name']}", json=SERVICE, timeout=2)
        except: pass
        time.sleep(10)

@app.on_event("startup")
def startup():
    register()
    threading.Thread(target=heartbeat_loop, daemon=True).start()

prefs = {"theme": "light", "notifications": True, "language": "en"}

class PrefsBody(BaseModel):
    theme: str | None = None
    notifications: bool | None = None
    language: str | None = None

@app.get("/api/preferences")
def get_prefs():
    return prefs

@app.put("/api/preferences")
def update_prefs(body: PrefsBody):
    for k, v in body.dict(exclude_none=True).items():
        prefs[k] = v
    return prefs

@app.get("/health")
def health():
    return "OK"
