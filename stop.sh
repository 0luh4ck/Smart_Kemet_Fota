#!/bin/bash

# Script pour arrêter le serveur Kemet FOTA

echo "🛑 Arrêt du serveur Kemet FOTA..."

# Trouver et arrêter le processus Node.js sur le port 3000
PID=$(lsof -ti:3000 2>/dev/null)

if [ -z "$PID" ]; then
    echo "ℹ️  Aucun processus trouvé sur le port 3000"
else
    echo "📋 Processus trouvé: $PID"
    kill -9 $PID 2>/dev/null
    echo "✅ Serveur arrêté"
fi

# Optionnel: arrêter tous les processus node (attention!)
read -p "Arrêter tous les processus Node.js? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    pkill -f "node.*server.js" 2>/dev/null
    echo "✅ Tous les processus Node.js arrêtés"
fi
