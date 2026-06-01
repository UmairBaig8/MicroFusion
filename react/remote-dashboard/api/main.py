import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from random import randint

app = FastAPI()

cors_origins = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(CORSMiddleware, allow_origins=cors_origins, allow_methods=["*"], allow_headers=["*"])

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
