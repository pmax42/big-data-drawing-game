import base64
import requests
import io
from PIL import Image

# === Configuration ===
image_path = "../data/tests/donut_noir.png"
url = "http://127.0.0.1:8000/predict"

# === Étape 1 : Charger et convertir l'image ===
with Image.open(image_path) as img:
    img = img.convert("L").resize((28, 28))  # Convertit en niveaux de gris si besoin
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    img_bytes = buffered.getvalue()
    img_base64 = base64.b64encode(img_bytes).decode("utf-8")

# === Étape 2 : Envoyer la requête POST ===
payload = {"image_base64": img_base64}
response = requests.post(url, json=payload)

# === Étape 3 : Afficher la réponse ===
print("Status:", response.status_code)
print("Réponse JSON:", response.json())
