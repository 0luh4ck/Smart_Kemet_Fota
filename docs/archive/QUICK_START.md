# 🚀 Guide de Démarrage Rapide - KEMET FOTA

## Lancement des Sites

### Option 1 : Démarrage Simple (Sans IA Python)

```bash
# 1. Installer les dépendances Node.js
npm install

# 2. Démarrer le serveur
npm start

# 3. Accéder aux interfaces
# Admin: http://localhost:3000/public/admin.html
# Cockpit: http://localhost:3000/public/cockpit.html
```

### Option 2 : Démarrage Complet (Avec IA Python)

```bash
# Terminal 1 : Serveur Node.js
npm start

# Terminal 2 : Serveur Python IA (optionnel)
./start-ai-server.sh
# ou manuellement:
cd kemet_ia_project/backend
source ../../venv/bin/activate
python -m uvicorn api_server:app --host 0.0.0.0 --port 8001 --reload
```

## Fonctionnalités Industrielles Implémentées

### 1. Types de Mises à Jour

**Optionnelle** (Verte) :
- Notification popup dans le cockpit
- L'utilisateur peut accepter ou reporter

**Obligatoire** (Rouge) :
- Bloque le cockpit avec écran de mise à jour
- Installation forcée sans confirmation
- Barre de progression du flashage

### 2. Détection IA des Tendances Critiques

- Scanne automatiquement la flotte toutes les 30 secondes
- Détecte si >30% des véhicules ont une détérioration (SOH < 70%)
- Affiche une bannière d'alerte avec bouton "Lancer campagne globale"
- Génère des logs système avec timestamp

### 3. Détérioration Réaliste du SOH

- Se dégrade en fonction de la vitesse simulée
- Se dégrade en fonction de la température
- Plus la vitesse est élevée (>100 km/h), plus la dégradation est rapide
- Température élevée (>50°C) accélère la détérioration

### 4. Journal de Logs Système

- Affiche tous les événements IA et système
- Codes couleurs :
  - 🟡 Jaune : Alertes IA
  - 🔴 Rouge : Erreurs / Mises à jour obligatoires
  - 🟢 Vert : Succès / Optimisations
  - 🔵 Bleu : Informations système

## Tests Rapides

### Tester une Mise à Jour Obligatoire

1. **Admin** → Section "FOTA Updates"
2. Créer une mise à jour
3. Sélectionner "Obligatoire (Critique)"
4. Créer la mise à jour
5. Dans le **Cockpit**, le véhicule sera bloqué automatiquement

### Tester la Détérioration du SOH

1. **Cockpit** → Connecter un véhicule
2. Cliquer "Simuler Trajet"
3. Observer le SOH se dégrader en temps réel
4. La vitesse et la température affectent la dégradation

### Tester la Détection IA

1. **Admin** → Section "AI Predictive"
2. Cliquer "Analyze Fleet"
3. Si >30% des véhicules ont SOH < 70%, une bannière s'affiche
4. Consulter les logs système pour voir les détections

## Codes Couleurs Industriels

- 🟢 **Vert** : Optimisations, confort, mises à jour optionnelles
- 🟡 **Jaune** : Alertes IA, maintenance préventive suggérée
- 🔴 **Rouge** : Critique, mises à jour obligatoires, erreurs
- 🔵 **Bleu** : Informations système, logs

## Communication Inter-Pages

Le système utilise `localStorage` pour simuler un serveur cloud :
- Les mises à jour sont stockées dans `kemet_fota_updates`
- Les notifications dans `kemet_fota_notifications`
- Les logs dans `kemet_fota_logs`

Les pages communiquent via des événements personnalisés JavaScript.

## Dépannage

**Le cockpit ne reçoit pas les notifications** :
- Vérifier que `industrialFOTA.js` est chargé dans cockpit.html
- Ouvrir la console du navigateur pour voir les erreurs

**La détection IA ne fonctionne pas** :
- Vérifier que la section "AI Predictive" est ouverte
- Les logs apparaissent automatiquement dans le journal

**Les mises à jour obligatoires ne bloquent pas** :
- Vérifier que le type "Obligatoire (Critique)" est sélectionné
- Vérifier la console pour les erreurs

## Architecture

```
Admin (Constructeur)
    ↓ (Crée mise à jour)
IndustrialFOTA (localStorage)
    ↓ (Notification)
Cockpit (Véhicule)
    ↓ (Accepte/Reçoit forcée)
Installation
```

Tout est synchronisé via `localStorage` pour simuler un système cloud réel.
