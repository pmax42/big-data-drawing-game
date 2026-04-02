from fastapi import FastAPI
from api.predict import predict_router
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
import os

app = FastAPI(root_path="/ml")


@app.on_event("startup")
async def verify_ml_model_exists():
    model_path = Path(__file__).resolve().parents[1] / "models" / "model.pt"
    if not model_path.exists():
        raise RuntimeError(
            f"Modèle ML introuvable : {model_path}. "
            "Copiez `ml/models/model.pt` ou montez le volume Docker `ml-models` avant de démarrer."
        )

app.include_router(predict_router)

# CORS configuration - restrict to frontend origins
allowed_origins = os.getenv("CORS_ORIGINS", "http://localhost:4200,http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/")
def root():
    return {"message": "API ML prête"}
