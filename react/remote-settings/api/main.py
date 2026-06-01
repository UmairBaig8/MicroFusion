import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

cors_origins = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(CORSMiddleware, allow_origins=cors_origins, allow_methods=["*"], allow_headers=["*"])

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
