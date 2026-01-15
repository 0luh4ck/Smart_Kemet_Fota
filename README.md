# Kemet OS - Système de Gestion de Flotte (FOTA & IA)

Kemet OS est une plateforme professionnelle complète de gestion de flotte automobile intégrant un système FOTA (Firmware Over-The-Air) avancé et une Intelligence Artificielle prédictive. Ce système permet aux constructeurs de surveiller, diagnostiquer et mettre à jour leurs véhicules à distance, tout en offrant aux utilisateurs une interface "Jumeau Numérique" (Digital Twin).

## 🚀 Fonctionnalités Principales

### 🖥️ Interface Administrateur (Mission Control)
*   **Tableau de bord de flotte** : Vue d'ensemble de l'état de santé, batterie et connectivité de tous les véhicules.
*   **FOTA Orchestrator** : Création et déploiement de mises à jour logicielles avec ciblage précis.
*   **IA Prédictive** : Détection automatique des anomalies et recommandations de maintenance.
*   **Mode Sombre/Clair** : Interface adaptative avec persistance des préférences.
*   **Déploiement Massif** : Mise à jour de toute la flotte en un clic avec priorisation intelligente.

### 🚗 Interface Cockpit (Digital Twin)
*   **Visualisation Temps Réel** : État de la batterie, santé système, réseau et vitesse.
*   **Gestion des Mises à Jour** :
    *   **Optionnelles** : Notification popup, installation au choix.
    *   **Obligatoires** : Installation forcée pour la sécurité critique.
    *   **Intelligentes** : Recommandation du meilleur moment par l'IA (ex: charge nocturne).
*   **Simulation de Conduite** : Test des scénarios de décharge, recharge et mouvement.

### 🧠 Intelligence Artificielle (Python Microservice)
*   **Prédiction de Pannes** : Analyse des données télémétriques pour anticiper les problèmes.
*   **Scoring de Risque** : Évaluation de la santé de chaque véhicule.
*   **Recommandations Contextuelles** : Suggestions d'actions basées sur l'état du véhicule et les habitudes d'utilisation.

---

## 🛠️ Architecture Technique

Le projet suit une architecture micro-services modulaire :

*   **Frontend (/public)** : Vanilla JS, CSS3 (Variables), HTML5. Pas de framework lourd pour une performance maximale.
*   **Backend Core (Node.js)** : Serveur Express, Socket.IO pour le temps réel.
*   **Service IA (Python)** : FastAPI, Scikit-learn pour les modèles ML.
*   **Base de Données** : MongoDB pour le stockage des véhicules, mises à jour et logs.

### Structure des Dossiers

```
/
├── public/                 # Interface Utilisateur (Frontend)
│   ├── assets/             # Ressources statiques
│   │   ├── css/            # Styles (admin.css, cockpit.css...)
│   │   ├── js/             # Scripts (admin.js, cockpit.js...)
│   │   └── images/         # Images des véhicules et logos
│   ├── admin.html          # Page d'administration
│   ├── cockpit.html        # Page cockpit véhicule
│   └── index.html          # Page d'accueil
├── core/                   # Logique Métier
│   ├── engine.js           # Moteur de simulation
│   └── fota.js             # Logique FOTA partagée
├── kemet_ia_project/       # Service IA (Python)
├── routes/                 # Routes API Express
├── services/               # Services Node.js
└── docs/                   # Documentation du projet
```

---

## 💻 Installation et Démarrage

### Prérequis
*   Node.js (v14+)
*   Python (v3.8+)
*   MongoDB (Local ou Atlas)

### 1. Installation

```bash
# Installer les dépendances Node.js
npm install

# (Optionnel) Installer les dépendances Python pour l'IA
pip install -r kemet_ia_project/requirements.txt
```

### 2. Configuration
Créez un fichier `.env` à la racine :
```env
MONGODB_URI=mongodb://localhost:27017/kemet_fota
PORT=3000
PYTHON_AI_URL=http://localhost:8001
```

### 3. Démarrage

**Lancement rapide (Tout-en-un)** :
```bash
./start.sh
```

**Lancement manuel** :
```bash
# Terminal 1 : Serveur Node.js
npm start

# Terminal 2 : Serveur IA (Optionnel)
./start-ai-server.sh
```

### 4. Accès
*   **Accueil** : `http://localhost:3000`
*   **Admin** : `http://localhost:3000/public/admin.html`
*   **Cockpit** : `http://localhost:3000/public/cockpit.html`

---

## 🧪 Simulation et Tests

Le projet inclut un simulateur de véhicule puissant pour tester les scénarios FOTA sans matériel réel.

### Utilisation du Simulateur
```bash
# Lancer un véhicule simulé aléatoire
node simulator/vehicle-simulator.js

# Lancer un véhicule spécifique
node simulator/vehicle-simulator.js KEMET-EZO-2026-1234

# Options de simulation
node simulator/vehicle-simulator.js --weak-network  # Simuler réseau faible
node simulator/vehicle-simulator.js --charging      # Simuler véhicule en charge
node simulator/vehicle-simulator.js --discharging   # Simuler décharge batterie
```

---

## 📚 Documentation Détaillée

Les guides détaillés ont été archivés dans le dossier `docs/archive` :
*   `ADMIN_IMPROVEMENTS.md` : Détails sur le design admin.
*   `AI_INTEGRATION.md` : Documentation API et modèles IA.
*   `COCKPIT_IMPROVEMENTS.md` : Fonctionnalités du cockpit.
*   `MONGODB_SETUP.md` : Guide de dépannage base de données.
*   `TESTING_GUIDE.md` : Plans de test complets.

---

## 🤝 Support

Pour toute question technique ou contribution, veuillez consulter les scripts dans `package.json` ou contacter l'équipe de développement Black Dev Groupe 9.
