# Big Data Project - Application de Pictionary

<p align="center">
  <img src="https://img.shields.io/badge/Angular_19-DD0031?style=for-the-badge&logo=angular&logoColor=white" alt="Angular" />
  <img src="https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS" />
  <img src="https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white" alt="PyTorch" />
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
</p>

> Application web de reconnaissance de dessins utilisant un modèle de machine learning (CNN). L'utilisateur dessine sur un canvas interactif et l'IA tente de deviner son œuvre en temps réel.

## Démonstration

![Demo GIF](demo.gif)

*Capture d'écran de l'interface utilisateur*

## Architecture du Système

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   FRONTEND      │────│    BACKEND      │────│   ML SERVICE    │
│   Angular 19    │    │    NestJS       │    │   FastAPI       │
│                 │    │                 │    │   PyTorch       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
        │                       │                       │
        │                       │                       │
        └───────────────────────┼───────────────────────┘
                                │
                        ┌────────────────┐
                        │   DATABASE     │
                        │   MongoDB      │
                        └────────────────┘
```

## Stack Technique

### Frontend - Angular 19

- **Framework**: Angular 19 avec Standalone Components
- **UI Library**: Angular Material 19
- **Visualisations**: ECharts + ngx-echarts + echarts-wordcloud
- **State Management**: RxJS (Observables et Reactive Forms)
- **Routing**: Angular Router avec guards d'authentification
- **Styling**: SCSS avec méthodologie BEM
- **Canvas**: HTML5 Canvas pour le dessin interactif

### Backend - NestJS

- **Framework**: NestJS 11 (Node.js/TypeScript)
- **Base de données**: MongoDB avec Mongoose ODM
- **Authentification**: JWT (JSON Web Tokens) avec Passport
- **Architecture**: Clean Architecture (Controllers, Services, DTOs)
- **API**: RESTful avec documentation Swagger
- **Validation**: class-validator et class-transformer

### Machine Learning - PyTorch

- **Framework ML**: PyTorch pour la reconnaissance d'images
- **API**: FastAPI avec endpoints de prédiction
- **Input**: Canvas HTML5 → Matrice binaire 28x28
- **Output**: Prédictions avec scores de confiance
- **Preprocessing**: OpenCV et Pillow pour le traitement d'images

### DevOps et Infrastructure

- **Containerisation**: Docker et Docker Compose
- **Orchestration**: 4 services (Frontend, Backend, ML, MongoDB)
- **Production**: Images optimisées avec multi-stage builds

## Fonctionnalités Principales

### Interface de Dessin

- **Canvas interactif** avec support de dessin (souris ou tactile)
- **Prédiction en temps réel** avec debouncing (500ms)
- **Barre de confiance** avec couleurs dynamiques (rouge→jaune→vert)
- **Sélection de catégories** avant le jeu (animaux, objets, nourriture)
- **Système de rounds** avec progression et scoring

### Dashboard Administrateur

- **Nuage de mots** interactif (taux de réussites ou échecs) avec echarts-wordcloud
- **Graphiques de performance** par catégorie et utilisateur
- **Évolution temporelle** des taux de réussite avec filtres avancés
- **Top 5 des mots les plus difficiles** avec visualisations ECharts
- **Métriques du modèle ML** (accuracy, loss, etc.)

### Gestion Utilisateurs

- **Authentification sécurisée** avec JWT et refresh tokens
- **Profils utilisateurs** avec statistiques personnalisées
- **Guards Angular** pour la protection des routes
- **Validation complète** des formulaires avec feedback UX

### Visualisations Avancées

- **ECharts** pour tous les graphiques (barres, lignes, secteurs)
- **Filtres réactifs** avec Angular Reactive Forms
- **Responsive design** avec Angular Material Grid
- **Animations fluides** et transitions CSS

## Installation et Démarrage

### Prérequis

```bash
- Node.js 18+ et npm
- Python 3.8+ et pip
- Docker et Docker Compose
```

### Démarrage rapide avec Docker (Recommandé)

```bash
# Cloner le projet
git clone https://github.com/pmax42/big-data-drawing-game.git
cd big-data-drawing-game

# Lancer tous les services
docker-compose up -d

# Vérifier le statut
docker-compose ps
```

### Accès à l'application

**URL d'accès :** http://localhost:4200

### Démarrage manuel

#### Backend

```bash
cd backend
npm install
cp .env.example .env  # Configurer les variables (voir partie "Variables d'Environnement Backend" ci-dessous)

# Démarrage backend
npm run start:dev     # Port 3000
```

#### Frontend

```bash
cd frontend
npm install

# Démarrage avec proxy vers backend
npm run start            # Port 4200
```

#### ML Service

```bash
cd ml
pip install -r requirements.txt

# Démarrage du service ML
cd api
uvicorn main:app --reload
```

### Initialisation des données (Seeding)

Pour tester l'application avec des données initiales (notamment pour accéder au dashboard administrateur), un script de seeding s'exécutera automatiquement lors du premier lancement. Il générera un compte administrateur prêt à l'emploi (développement seulement).

Les identifiants sont :

- Utilisateur : test
- Mot de passe : test123

## Configuration

### Variables d'Environnement Backend (.env)

```bash
# Base de données MongoDB
MONGODB_URI=mongodb://mongodb:27017/pictionary-db
MONGODB_DB_NAME=pictionary-db

# Authentification JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d

# Configuration serveur
PORT=3000
NODE_ENV=development

# Service ML
ML_API_URL=http://ml:8000
ML_API_TIMEOUT=30000
```

### Configuration Angular (environment.ts)

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000',
  mlApiUrl: 'http://localhost:8000'
};
```

## Modèles de Données

### Word (Mots et Catégories)

```typescript
interface Word {
  _id: ObjectId;
  label: string;           // "chat", "chien", "voiture"
  category: WordCategory;  // "animal", "object", "food"
  metrics: {
    totalAttempts: number;   // Nombre total de tentatives
    successCount: number;    // Nombre de réussites
    successRate: number;     // Taux de réussite calculé
    avgConfidence: number;   // Confiance moyenne de l'IA
  };
  createdAt: Date;
  updatedAt: Date;
}
```

### Game (Parties de Jeu)

```typescript
interface Game {
  _id: ObjectId;
  user: ObjectId;          // Référence vers l'utilisateur
  category?: string;       // Catégorie sélectionnée (optionnel)
  rounds: [{
    word: ObjectId;        // Mot à deviner
    drawing: string;       // Canvas encodé en base64
    predictions: [{
      label: string;       // Prédiction de l'IA
      confidence: number;  // Score de confiance [0-1]
    }];
    success: boolean;      // Round réussi ou échoué
    timeMs: number;        // Temps passé en millisecondes
  }];
  totalScore: number;      // Score total de la partie
  completedAt?: Date;      // Date de fin de partie
  createdAt: Date;
}
```

### User (Utilisateurs)

```typescript
interface User {
  _id: ObjectId;
  username: string;
  email: string;
  passwordHash: string;    // Hash bcrypt du mot de passe
  stats: {
    totalGames: number;      // Nombre total de parties
    totalScore: number;      // Score cumulé
    avgSuccessRate: number;  // Taux de réussite moyen
    avgTimeMs: number;       // Temps moyen par round
    favoriteCategory?: string; // Catégorie préférée
  };
  createdAt: Date;
  lastLoginAt?: Date;
}
```

## Responsive Design

- **Breakpoints**: Mobile (480px), Tablet (768px), Desktop (1024px+)
- **Angular Material**: Grid system responsive automatique
- **Touch Events**: Support complet pour dessin sur mobile
- **PWA Ready**: Service workers pour cache et offline

## Déploiement

### Production avec Docker

```bash
# Build et déploiement
docker-compose -f docker-compose.prod.yml up -d

# Monitoring
docker-compose logs -f
docker stats
```

### Options pour déploiement sur Cloud

- **Frontend**: Netlify, Vercel (build statique)
- **Backend + ML**: AWS ECS, Google Cloud Run
- **Database**: MongoDB Atlas
- **CI/CD**: GitHub Actions avec Docker Registry

## Machine Learning - Détails Techniques

### Architecture du Modèle

```python
# Modèle CNN PyTorch pour reconnaissance 28x28
Conv2d(1, 16, 3x3, 1) → BatchNorm(16) → ReLU() → MaxPool(2)
Conv2d(16, 32, 3x3, 1) → BatchNorm(32) → ReLU() → MaxPool(2)  
Conv2d(32, 64, 3x3, 1) → BatchNorm(64) → ReLU() → MaxPool(2) 
Conv2d(64, 128, 3x3, 1) → BatchNorm(128) → ReLU() → MaxPool(2)
Flatten() → Linear(128, 256) → ReLU() → DropOut(0.5) → Linear(256, num_classes)
```

### Performance du Modèle

- **Accuracy**: ~96% sur données de validation
- **Temps d'inférence + requête API**: <100ms par prédiction
- **Taille du modèle**: ~500KB (optimisé pour production)
- **Classes supportées**: 3 catégories de dessins, 21 au total

### Préparer et entraîner le modèle d'IA (Local)

Pour modifier et/ou entrainer à nouveau le modèle, voici la commande à exécuter à la source du projet :

```bash
docker-compose exec ml-api python scripts/download_data.py --type ndjson
```

#### Génération du modèle

Ouvrez le fichier ```ml/train_model.ipynb``` dans votre éditeur (VSCode, Jupyter, etc.), assurez-vous d'utiliser le kernel de votre environnement virtuel venv, et exécutez toutes les cellules. Cela va générer le fichier ```ml/models/model.pt```.

## Valeur Pédagogique et Conclusion

### Compétences Développées

- **Full Stack Development**: Architecture complète 3-tiers
- **Intelligence Artificielle**: Conception sur mesure et intégration d'un Convolutional Neural Network en production
- **Big Data**: Collecte, agrégation et visualisation de métriques
- **DevOps**: Containerisation et orchestration multi-services
- **UX/UI Design**: Interface responsive avec visualisations riches

Ce projet a mobilisé une large palette de compétences, allant du développement web fullstack à l'intelligence artificielle, en passant par la gestion de données à grande échelle. Une attention particulière a été portée à la conception d'une architecture scalable ainsi qu’à l’optimisation de l’expérience utilisateur. La répartition des tâches au sein de l’équipe s’est appuyée sur les forces de chacun, favorisant une dynamique collaborative où l’échange de connaissances a permis à chaque membre de monter en compétences.

---

*Projet réalisé dans le cadre du cours de Big Data - 2024-2025*
