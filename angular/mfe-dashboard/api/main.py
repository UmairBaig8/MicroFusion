import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from random import randint
import threading, time, requests

app = FastAPI()

cors_origins = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(CORSMiddleware, allow_origins=cors_origins, allow_methods=["*"], allow_headers=["*"])

REGISTRY_URL = os.getenv("REGISTRY_URL", "http://angular-shell:80/api/registry")
SERVICE = {
    "name": os.getenv("SERVICE_NAME", "dashboard"),
    "url": os.getenv("ANGULAR_DASHBOARD_SELF", "http://angular-dashboard:80"),
    "apiPrefix": os.getenv("SERVICE_API_PREFIX", "/api/dashboard"),
    "uiUrl": os.getenv("ANGULAR_DASHBOARD_URL", "http://localhost:4101/remoteEntry.json"),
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

@app.get("/api/metrics")
def metrics():
    return {"sales": 12430, "users": 1204, "conversion": 3.24, "growth": randint(1, 15)}

@app.get("/api/recent")
def recent():
    return {"activities": [
        {"action": "Order placed", "value": "$240", "time": "2 min ago"},
        {"action": "User signed up", "value": "id: 1205", "time": "15 min ago"},
        {"action": "Refund issued", "value": "$95", "time": "1 hour ago"},
    ]}

@app.get("/health")
def health():
    return "OK"
