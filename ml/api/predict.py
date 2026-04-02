import os
import cv2
import base64
import shutil
import io
import torch
import numpy as np
from PIL import Image
from pydantic import BaseModel
from typing import List
from datetime import datetime
from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from pathlib import Path
import pandas as pd
from scripts.utils import get_labels

from api.model import load_model

# Dossier debug
DEBUG_DIR = "../outputs/debug_images"
os.makedirs(DEBUG_DIR, exist_ok=True)

predict_router = APIRouter()
model = load_model()

CLASSES = get_labels()  # Récupération des classes depuis la base de données


# Correspond au dessin de l'utilisateur transformé en matrice binaire et envoyé par le frontend
class BinaryMatrixRequest(BaseModel):
    matrix: List[List[int]]


def clear_debug_images():
    for fn in os.listdir(DEBUG_DIR):
        path = os.path.join(DEBUG_DIR, fn)
        if os.path.isfile(path) or os.path.islink(path):
            os.unlink(path)
        elif os.path.isdir(path):
            shutil.rmtree(path)


# Horodatage pour les noms de fichiers
def timestamp():
    return datetime.now().strftime("%Y%m%d_%H%M%S")


# Prétraitement de la matrice
def preprocess_matrix(matrix: List[List[int]], debug=True) -> torch.Tensor:
    # Convertir la matrice en tableau numpy
    arr_uint8 = (np.array(matrix) > 0).astype(np.uint8) * 255

    if debug:
        Image.fromarray(arr_uint8).save(
            os.path.join(DEBUG_DIR, f"original_{timestamp()}.png")
        )

    # ------------------------------------------------------------------
    # 2) Dilatation légère pour épaissir les traits très fins
    # ------------------------------------------------------------------
    kernel3 = np.ones((3, 3), np.uint8)
    arr_dilated = cv2.dilate(arr_uint8, kernel3, iterations=1)

    # ------------------------------------------------------------------
    # 3) Recadrage + padding carré pour conserver le rapport d’aspect
    # ------------------------------------------------------------------
    coords = cv2.findNonZero((arr_dilated > 0).astype(np.uint8))
    if coords is not None:
        x, y, w, h = cv2.boundingRect(coords)
        cropped = arr_dilated[y : y + h, x : x + w]
    else:  # aucune trace blanche : on garde l’image telle quelle
        cropped = arr_dilated

    side = max(cropped.shape)  # côté du carré
    square = np.zeros((side, side), np.uint8)  # fond noir carré
    # centrage du cropped dans le carré
    dy = (side - cropped.shape[0]) // 2
    dx = (side - cropped.shape[1]) // 2
    square[dy : dy + cropped.shape[0], dx : dx + cropped.shape[1]] = cropped

    # ------------------------------------------------------------------
    # 4) Redimensionnement doux puis seuillage ferme
    # ------------------------------------------------------------------
    resized = cv2.resize(square, (26, 26), interpolation=cv2.INTER_AREA)

    bin26 = (resized > 50).astype(np.uint8) * 255

    # ------------------------------------------------------------------
    # 5) Padding 1 px noir de chaque côté  →  28 × 28
    # ------------------------------------------------------------------
    padded = cv2.copyMakeBorder(bin26, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0)

    if debug:
        Image.fromarray(padded).save(
            os.path.join(DEBUG_DIR, f"processed_{timestamp()}.png")
        )

    # ------------------------------------------------------------------
    # 6) Passage en float32 dans {0.,1.} puis en tenseur Torch
    # ------------------------------------------------------------------
    padded = (padded > 0).astype(np.float32)  # 0. / 1.
    tensor = (
        torch.tensor(padded, dtype=torch.float32).unsqueeze(0).unsqueeze(0)
    )  # [1,1,28,28]
    return tensor


# Prédiction
def predict_tensor(tensor: torch.Tensor):
    with torch.no_grad():
        output = model(tensor)
        probs = torch.nn.functional.softmax(output, dim=1)[0]
        pred = torch.argmax(probs).item()
        top3 = torch.topk(probs, 3)
        return {
            "prediction": CLASSES[pred],
            "confidence": probs[pred].item(),
            "topPredictions": [
                {"class": CLASSES[idx], "confidence": prob.item()}
                for prob, idx in zip(top3.values, top3.indices)
            ],
        }


# Route utilisée par le frontend pour envoyer la matrice binaire
@predict_router.post("/predict-from-binary-matrix")
def predict_from_matrix(data: BinaryMatrixRequest):
    try:
        clear_debug_images()
        tensor = preprocess_matrix(data.matrix)
        result = predict_tensor(tensor)
        print(f"Prediction result: {result}")
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@predict_router.get("/stats")
def stats():
    csv_path = Path(__file__).parent / ".." / "outputs" / "stats.csv"

    try:
        df = pd.read_csv(csv_path.resolve())

        data = df.to_dict(orient="records")

        return JSONResponse(content=data)

    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Fichier stats.csv introuvable.")
    except Exception as e:
        # Toute autre erreur (lecture, format, etc.)
        raise HTTPException(status_code=400, detail=str(e))


# Code pour test API
class ImageInput(BaseModel):
    image_base64: str  # image 28x28 PNG encodée en base64


def preprocess(image_bytes: bytes) -> torch.Tensor:
    image = Image.open(io.BytesIO(image_bytes)).convert("L").resize((28, 28))
    arr = np.array(image).astype(np.float32) / 255.0
    tensor = torch.tensor(arr).unsqueeze(0).unsqueeze(0)  # shape: (1, 1, 28, 28)
    return tensor


@predict_router.post("/predict")
def predict(data: ImageInput):
    try:
        image_bytes = base64.b64decode(data.image_base64)
        tensor = preprocess(image_bytes)

        with torch.no_grad():
            output = model(tensor)
            pred = torch.argmax(output, dim=1).item()

        return {"prediction": CLASSES[pred]}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
