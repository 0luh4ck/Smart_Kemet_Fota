#!/bin/bash

# Script d'aide pour configurer MongoDB

echo "🔧 Configuration MongoDB pour Kemet FOTA"
echo ""

# Vérifier si MongoDB est installé
if command -v mongod &> /dev/null; then
    echo "✅ MongoDB est installé"
    
    # Vérifier si MongoDB est en cours d'exécution
    if pgrep -x "mongod" > /dev/null; then
        echo "✅ MongoDB est en cours d'exécution"
    else
        echo "⚠️  MongoDB n'est pas en cours d'exécution"
        echo ""
        echo "Pour démarrer MongoDB:"
        echo "  - Linux (systemd): sudo systemctl start mongod"
        echo "  - macOS (Homebrew): brew services start mongodb-community"
        echo "  - Windows: net start MongoDB"
        echo ""
        read -p "Voulez-vous démarrer MongoDB maintenant? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            if command -v systemctl &> /dev/null; then
                sudo systemctl start mongod
            elif command -v brew &> /dev/null; then
                brew services start mongodb-community
            else
                echo "❌ Impossible de démarrer automatiquement. Veuillez démarrer MongoDB manuellement."
            fi
        fi
    fi
else
    echo "❌ MongoDB n'est pas installé"
    echo ""
    echo "Options d'installation:"
    echo "  1. MongoDB Community Edition (local):"
    echo "     https://www.mongodb.com/try/download/community"
    echo ""
    echo "  2. MongoDB Atlas (cloud, gratuit):"
    echo "     https://www.mongodb.com/cloud/atlas/register"
    echo "     Puis modifiez MONGODB_URI dans .env avec votre URI Atlas"
    echo ""
fi

echo ""
echo "📝 Pour utiliser MongoDB Atlas (cloud):"
echo "   1. Créez un compte gratuit sur https://www.mongodb.com/cloud/atlas"
echo "   2. Créez un cluster gratuit"
echo "   3. Obtenez votre URI de connexion"
echo "   4. Modifiez le fichier .env avec:"
echo "      MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/kemet_fota"
echo ""
