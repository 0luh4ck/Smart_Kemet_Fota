#!/bin/bash

# Script pour démarrer le serveur Python IA
# Assurez-vous d'avoir activé votre environnement virtuel Python

echo "🚀 Démarrage du serveur Python IA KEMET..."

cd kemet_ia_project/backend

# Vérifier si l'environnement virtuel existe
if [ ! -d "../../venv" ]; then
    echo "⚠️  Environnement virtuel non trouvé. Création..."
    cd ../..
    python3 -m venv venv
    source venv/bin/activate
    pip install -r kemet_ia_project/requirements.txt
    pip install -r kemet_ia_project/backend/requirements.txt
    cd kemet_ia_project/backend
fi

# Activer l'environnement virtuel
source ../../venv/bin/activate

# Vérifier si les dépendances sont installées
if ! python -c "import fastapi" 2>/dev/null; then
    echo "📦 Installation des dépendances Python..."
    pip install fastapi uvicorn pydantic pandas numpy scikit-learn joblib
fi

# Démarrer le serveur
echo "✅ Démarrage du serveur sur http://localhost:8001"
python -m uvicorn api_server:app --host 0.0.0.0 --port 8001 --reload
