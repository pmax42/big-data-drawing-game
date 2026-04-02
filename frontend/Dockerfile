# Stage 1: Build
FROM node:20-alpine AS builder

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers de dépendances
COPY package*.json ./

# Installer les dépendances
RUN npm install

# Copier le reste du code source
COPY . .

# Construire les fichiers statiques Angular
RUN npm run build

# Stage 2: NGINX
FROM nginx:alpine

# Copier les fichiers construits par Angular dans le répertoire de diffusion d'NGINX
COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html/

# Copier la configuration personnalisée d'NGINX
COPY nginx/nginx.conf /etc/nginx/nginx.conf

# Exposer le port utilisé par NGINX (80)
EXPOSE 80
