# Intégration du Modèle IA KEMET

## Vue d'ensemble

Le modèle IA d'entraînement a été intégré dans le système FOTA KEMET. Le modèle Python utilise un **DecisionTreeClassifier** pour prédire les problèmes des véhicules et recommander des mises à jour.

## Architecture

```
┌─────────────────┐
│   Admin UI      │
│   (Node.js)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  routes/ai.js   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐      HTTP      ┌─────────────────┐
│ aiService.js    │ ────────────► │  Python Server  │
│ (Node.js)       │                │  (FastAPI)      │
└─────────────────┘                └────────┬────────┘
                                             │
                                             ▼
                                    ┌─────────────────┐
                                    │  ai_service.py   │
                                    │  (Modèle ML)     │
                                    └─────────────────┘
```

## Démarrage

### 1. Installer les dépendances Python

```bash
# Activer l'environnement virtuel
source venv/bin/activate

# Installer les dépendances
pip install -r kemet_ia_project/requirements.txt
pip install -r kemet_ia_project/backend/requirements.txt
pip install fastapi uvicorn
```

### 2. Démarrer le serveur Python IA

```bash
# Option 1: Utiliser le script
./start-ai-server.sh

# Option 2: Manuellement
cd kemet_ia_project/backend
python -m uvicorn api_server:app --host 0.0.0.0 --port 8001 --reload
```

Le serveur sera accessible sur `http://localhost:8001`

### 3. Démarrer le serveur Node.js

```bash
npm start
```

## Fonctionnalités

### 1. Prédiction de problèmes véhicule

**Endpoint Python:** `POST /predict/vehicle`

**Endpoint Node.js:** `POST /api/ai/predict/user/:vin`

Le modèle analyse:
- État de santé (SOH)
- Niveau de batterie
- Statut réseau
- Codes d'erreur
- Anomalies de freinage régénératif
- Problèmes de charge

**Réponse:**
```json
{
  "has_problems": true,
  "risk_score": 75.5,
  "risk_category": "Élevé",
  "confidence": 0.87,
  "recommended_updates": [...]
}
```

### 2. Analyse de flotte

**Endpoint Python:** `POST /analyze/fleet`

**Endpoint Node.js:** `POST /api/ai/predict/fleet`

Analyse la santé globale de la flotte et identifie les véhicules à risque.

### 3. Recommandations de mise à jour

**Endpoint Python:** `POST /recommendations/vehicle`

Génère des recommandations spécifiques basées sur les problèmes détectés.

## Configuration

### Variables d'environnement

Ajoutez dans `.env`:

```env
PYTHON_AI_URL=http://localhost:8001
```

Si le serveur Python n'est pas disponible, le système basculera automatiquement sur la logique simple (fallback).

## Modèle d'entraînement

Le modèle est entraîné sur `fleet_vehicles_1000.csv` et sauvegardé dans `model_artifacts.pkl`.

### Réentraîner le modèle

```bash
cd kemet_ia_project
python train_model.py
```

## API Documentation

Une fois le serveur Python démarré, accédez à la documentation interactive:

- Swagger UI: `http://localhost:8001/docs`
- ReDoc: `http://localhost:8001/redoc`

## Dépannage

### Le serveur Python ne démarre pas

1. Vérifiez que Python 3.8+ est installé
2. Vérifiez que toutes les dépendances sont installées
3. Vérifiez que le port 8001 n'est pas utilisé

### Le modèle n'est pas trouvé

Le fichier `model_artifacts.pkl` doit être présent dans `kemet_ia_project/`. Si absent, le système utilisera la logique de fallback.

### Erreurs de connexion

Si Node.js ne peut pas se connecter au serveur Python, vérifiez:
- Le serveur Python est démarré
- La variable `PYTHON_AI_URL` est correcte
- Aucun firewall ne bloque le port 8001

## Améliorations futures

- [ ] Cache des prédictions pour améliorer les performances
- [ ] Batch processing pour analyser plusieurs véhicules en une requête
- [ ] Intégration de modèles plus avancés (Random Forest, XGBoost)
- [ ] Prédiction temporelle (quand un problème va survenir)
