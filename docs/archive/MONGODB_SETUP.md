# 🔧 Configuration MongoDB

## Problème de connexion MongoDB

Si vous voyez l'erreur `ECONNREFUSED 127.0.0.1:27017`, cela signifie que MongoDB n'est pas accessible.

## Solutions

### Option 1 : MongoDB Local (Recommandé pour développement)

#### Installation sur Linux (Ubuntu/Debian)
```bash
# Installer MongoDB
sudo apt-get update
sudo apt-get install -y mongodb

# Démarrer MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Vérifier le statut
sudo systemctl status mongod
```

#### Installation sur macOS
```bash
# Avec Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

#### Installation sur Windows
1. Téléchargez MongoDB depuis : https://www.mongodb.com/try/download/community
2. Installez et démarrez le service MongoDB

### Option 2 : MongoDB Atlas (Cloud - Gratuit)

MongoDB Atlas offre un cluster gratuit (512 MB) parfait pour le développement.

#### Étapes :

1. **Créer un compte** : https://www.mongodb.com/cloud/atlas/register

2. **Créer un cluster gratuit** :
   - Choisissez "Free" (M0)
   - Sélectionnez une région proche
   - Créez le cluster

3. **Configurer l'accès** :
   - Dans "Network Access", ajoutez votre IP (ou 0.0.0.0/0 pour le développement)
   - Dans "Database Access", créez un utilisateur avec mot de passe

4. **Obtenir l'URI de connexion** :
   - Cliquez sur "Connect" sur votre cluster
   - Choisissez "Connect your application"
   - Copiez l'URI (format : `mongodb+srv://username:password@cluster.mongodb.net/`)

5. **Modifier le fichier `.env`** :
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/kemet_fota?retryWrites=true&w=majority
   ```
   Remplacez `username`, `password` et `cluster` par vos valeurs.

### Option 3 : Utiliser Docker (Alternative)

```bash
# Lancer MongoDB avec Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Vérifier
docker ps
```

## Vérification

Après avoir configuré MongoDB, vérifiez la connexion :

```bash
# Test de connexion MongoDB
mongosh mongodb://localhost:27017/kemet_fota

# Ou avec l'ancienne commande
mongo mongodb://localhost:27017/kemet_fota
```

## Script d'aide

Utilisez le script fourni pour vérifier et configurer MongoDB :

```bash
./setup-mongodb.sh
```

## Note importante

Le serveur peut démarrer même si MongoDB n'est pas disponible, mais les fonctionnalités de base de données ne fonctionneront pas. Pour un fonctionnement complet, MongoDB doit être accessible.
