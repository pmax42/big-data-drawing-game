# Utiliser Python 3.11 comme image de base
FROM python:3.11-slim

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers de dépendances (build context = root)
COPY ml/requirements.txt .
COPY classes.json .

# Installer les dépendances système nécessaires
RUN apt-get update && apt-get install -y \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Installer les dépendances Python
RUN pip install --no-cache-dir -r requirements.txt

# Copier le reste des fichiers du projet (api + scripts + modèles)
COPY ml ./

# Ajouter le dossier api au PYTHONPATH
ENV PYTHONPATH="${PYTHONPATH}:/app/api"

# Exposer le port pour l'API FastAPI
EXPOSE 8000

# Commande par défaut pour démarrer l'API
CMD ["uvicorn", "api.main:app", "--host", "0.0.0.0", "--port", "8000"]