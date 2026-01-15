#!/bin/bash

# Script de démarrage pour Kemet FOTA System

echo "🚗 Démarrage du système FOTA Kemet..."
echo ""

# Vérifier si le port est déjà utilisé
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  Le port 3000 est déjà utilisé"
    read -p "Voulez-vous arrêter le processus existant? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "🛑 Arrêt du processus sur le port 3000..."
        lsof -ti:3000 | xargs kill -9 2>/dev/null
        sleep 1
    else
        echo "❌ Démarrage annulé"
        exit 1
    fi
fi

# Vérifier MongoDB (optionnel)
if command -v mongosh &> /dev/null || command -v mongo &> /dev/null; then
    echo "✅ MongoDB détecté"
else
    echo "⚠️  MongoDB non détecté - Le serveur démarrera en mode dégradé"
    echo "   Consultez MONGODB_SETUP.md pour configurer MongoDB"
fi

echo ""
echo "🚀 Démarrage du serveur..."
echo ""

# Démarrer le serveur
npm start
