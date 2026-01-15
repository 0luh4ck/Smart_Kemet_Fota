# 🚀 Guide de Démarrage Rapide - Système FOTA Kemet

## Installation Rapide

### 1. Installer les dépendances
```bash
npm install
```

### 2. Démarrer MongoDB
Assurez-vous que MongoDB est en cours d'exécution :
```bash
# Local
mongod

# Ou utilisez MongoDB Atlas (cloud)
```

### 3. Configurer l'environnement
Créez un fichier `.env` :
```env
MONGODB_URI=mongodb://localhost:27017/kemet_fota
PORT=3000
```

### 4. Démarrer le serveur
```bash
npm start
```

Le serveur sera accessible sur `http://localhost:3000`

## Utilisation

### Scénario 1 : Créer un véhicule et une mise à jour

1. **Accédez à l'interface Admin** : `http://localhost:3000/public/admin.html`

2. **Créez un véhicule** :
   - Entrez un VIN (ex: `KEMET-EZO-2024-1234`) ou laissez vide pour générer automatiquement
   - Cliquez sur "Créer Véhicule"

3. **Créez une mise à jour** :
   - Allez dans l'onglet "Mises à Jour"
   - Remplissez le formulaire de création
   - Spécifiez les conditions requises (batterie, réseau, charge, etc.)
   - Cliquez sur "Créer la Mise à Jour"

4. **Déployez la mise à jour** :
   - Cliquez sur "Détails" sur une carte véhicule
   - Ou cliquez directement sur "Mise à Jour" sur une carte
   - Entrez l'ID de la mise à jour
   - La mise à jour sera envoyée si les conditions sont remplies

### Scénario 2 : Utiliser le simulateur de véhicule

1. **Installez les dépendances du simulateur** :
```bash
cd simulator
npm install
cd ..
```

2. **Lancez le simulateur** :
```bash
node simulator/vehicle-simulator.js KEMET-EZO-2024-5678
```

3. **Le simulateur va** :
   - Créer le véhicule s'il n'existe pas
   - Se connecter au serveur WebSocket
   - Simuler le comportement du véhicule
   - Répondre aux mises à jour FOTA

### Scénario 3 : Interface Cockpit (Utilisateur)

1. **Accédez au Cockpit** : `http://localhost:3000/public/cockpit.html`

2. **Connectez-vous** :
   - Entrez le VIN d'un véhicule (créé via Admin ou simulateur)
   - Cliquez sur "Se Connecter"

3. **Visualisez** :
   - Les statistiques en temps réel (batterie, santé, réseau)
   - Les notifications de mises à jour
   - L'historique des mises à jour
   - Les fonctionnalités installées

## Structure des VIN Kemet

Les VIN suivent ce format : `KEMET-[TYPE]-[ANNEE]-[NUMERO]`

Types disponibles :
- `EZO` : Type EZO
- `RED` : Type RED  
- `SIL` : Type SILVER

Exemples :
- `KEMET-EZO-2024-1234`
- `KEMET-RED-2024-5678`
- `KEMET-SIL-2024-9012`

## Conditions FOTA

L'IA vérifie automatiquement ces conditions avant d'envoyer une mise à jour :

- ✅ **Couverture réseau** : Minimum configuré (par défaut 50%)
- ✅ **Niveau de batterie** : Minimum configuré (par défaut 20%)
- ✅ **Véhicule à l'arrêt** : Par défaut requis
- ✅ **Véhicule en charge** : Optionnel selon la mise à jour
- ✅ **Charge nocturne** : Optionnel selon la mise à jour
- ✅ **Santé du système** : Minimum 50%
- ✅ **Véhicule en ligne** : Toujours requis

## Fonctionnalités IA

### Prédictions pour l'utilisateur
L'IA analyse les habitudes de conduite et recommande le meilleur moment pour les mises à jour.

### Prédictions pour la flotte
L'IA analyse toute la flotte et propose des mises à jour préventives ou correctives.

### Suggestions au constructeur
L'IA suggère des nouvelles fonctionnalités basées sur :
- Les problèmes communs de la flotte
- Les patterns d'utilisation
- Les expériences terrain

## Dépannage

### Le véhicule ne se connecte pas
- Vérifiez que MongoDB est en cours d'exécution
- Vérifiez que le serveur Node.js est démarré
- Vérifiez les logs dans la console

### Les mises à jour ne sont pas envoyées
- Vérifiez les conditions requises (batterie, réseau, etc.)
- Vérifiez que le véhicule est en ligne
- Consultez les raisons dans la réponse de l'API

### Erreurs MongoDB
- Vérifiez la connexion MongoDB dans `.env`
- Vérifiez que MongoDB est accessible
- Vérifiez les logs du serveur

## Commandes Utiles

```bash
# Démarrer le serveur en mode développement (avec auto-reload)
npm run dev

# Lancer un simulateur de véhicule
node simulator/vehicle-simulator.js

# Lancer plusieurs simulateurs (dans des terminaux différents)
node simulator/vehicle-simulator.js KEMET-EZO-2024-0001
node simulator/vehicle-simulator.js KEMET-RED-2024-0002
node simulator/vehicle-simulator.js KEMET-SIL-2024-0003
```

## Support

Pour toute question ou problème, consultez le README.md principal ou contactez l'équipe de développement.
