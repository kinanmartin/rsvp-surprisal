from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import sys
import os

# Add current directory to path to find local modules if needed
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from surprisal_engine import calculate_surprisal

app = FastAPI()

# Configure CORS
origins = [
    "http://localhost:5173", # Vite default
    "http://localhost:3000", # React default
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TextRequest(BaseModel):
    text: str

class WordData(BaseModel):
    word: str
    surprisal: float

class AnalysisResponse(BaseModel):
    words: List[WordData]

@app.get("/")
def read_root():
    return {"status": "ok", "message": "RSVP Surprisal Backend is running"}

@app.post("/analyze", response_model=AnalysisResponse)
def analyze_text(request: TextRequest):
    try:
        results = calculate_surprisal(request.text)
        return {"words": results}
    except Exception as e:
        print(f"Error processing text: {e}")
        raise HTTPException(status_code=500, detail=str(e))