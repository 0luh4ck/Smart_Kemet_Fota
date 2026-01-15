# 🧪 Guide de Test du Cockpit Kemet FOTA

## 🚀 Démarrage Rapide

### 1. Accéder au Cockpit
```
http://localhost:3000/public/cockpit.html
```
ou
```
http://localhost:8000/public/cockpit.html
```

## ✅ Tests à Effectuer

### Test 1: Mode Sombre par Défaut
**Attendu** : Interface sombre avec accents verts
- [ ] Fond noir/gris foncé
- [ ] Texte blanc/gris clair
- [ ] Accents verts (#004d40, #00ff88)
- [ ] Grille animée en arrière-plan

### Test 2: Connexion au Véhicule
**Actions** :
1. Entrer un VIN (ex: `KEMET-EZO-2026-1234`)
2. Cliquer sur "Se Connecter"

**Attendu** :
- [ ] Écran de connexion disparaît
- [ ] Cockpit s'affiche
- [ ] VIN affiché en haut
- [ ] Indicateur de connexion passe au vert
- [ ] Notification de bienvenue apparaît

### Test 3: Barres de Santé Remplies
**Attendu** :
- [ ] 4 cartes de statistiques affichées
- [ ] Barres animées progressivement
- [ ] Valeurs affichées (ex: 85%, 95%, 90%, 88%)
- [ ] Couleurs selon les valeurs :
  - Vert si > 60%
  - Jaune si 30-60%
  - Rouge si < 30%
- [ ] Effet shimmer sur les barres

### Test 4: Vérification Automatique des Mises à Jour
**Actions** :
1. Attendre 5 secondes après connexion
2. Observer la section "Mises à Jour Disponibles"

**Attendu** :
- [ ] Vérification automatique au démarrage
- [ ] Mises à jour affichées (si disponibles)
- [ ] Notification si mise à jour critique
- [ ] Nouvelle vérification après 10 minutes

### Test 5: Installation de Mise à Jour (Véhicule à l'Arrêt)
**Prérequis** : Véhicule avec état "À l'arrêt"

**Actions** :
1. Cliquer sur "Installer maintenant"

**Attendu** :
- [ ] Notification "Installation démarrée"
- [ ] Barre de progression apparaît
- [ ] Progression de 0% à 100%
- [ ] Notification "Installation terminée"
- [ ] Liste des mises à jour rafraîchie

### Test 6: Installation avec Véhicule en Mouvement
**Prérequis** : Véhicule avec état "En mouvement"

**Actions** :
1. Cliquer sur "Installer maintenant"

**Attendu** :
- [ ] Notification d'avertissement
- [ ] 3 options proposées :
  - "Installer quand même (risqué)"
  - "Planifier pour plus tard"
  - "Annuler"
- [ ] Chaque option fonctionne correctement

### Test 7: Planification de Mise à Jour
**Actions** :
1. Cliquer sur "Planifier" sur une mise à jour

**Attendu** :
- [ ] Notification de confirmation
- [ ] Message expliquant la planification
- [ ] Mise à jour marquée comme planifiée

### Test 8: Recommandation IA
**Actions** :
1. Cliquer sur "Conseil IA" sur une mise à jour

**Attendu** :
- [ ] Notification "Analyse IA en cours..."
- [ ] Requête API vers `/api/ai/recommend-update`
- [ ] Notification avec recommandation
- [ ] Actions suggérées (si disponibles)

### Test 9: Diagnostic IA
**Actions** :
1. Cliquer sur "Diagnostic IA" dans Actions Rapides

**Attendu** :
- [ ] Notification "Analyse IA en cours..."
- [ ] Requête API vers `/api/ai/diagnose`
- [ ] Notification avec diagnostic
- [ ] Recommandations affichées

### Test 10: Notifications
**Attendu** :
- [ ] Notifications apparaissent en haut de la section
- [ ] Animation de slide-in
- [ ] Icônes selon le type (✅❌⚠️ℹ️)
- [ ] Bordure latérale colorée
- [ ] Horodatage relatif
- [ ] Boutons d'action fonctionnels
- [ ] Maximum 10 notifications affichées

### Test 11: Gestion Multi-Véhicules
**Actions** :
1. Cliquer sur "Mes Véhicules"
2. Ajouter un nouveau VIN
3. Sélectionner un véhicule
4. Retirer un véhicule

**Attendu** :
- [ ] Modal s'ouvre
- [ ] Liste des véhicules affichée
- [ ] Ajout fonctionne
- [ ] Sélection change le véhicule actif
- [ ] Retrait supprime de la liste
- [ ] Sauvegarde dans localStorage

### Test 12: Statut de Connexion en Temps Réel
**Actions** :
1. Observer l'indicateur de connexion
2. Fermer l'onglet
3. Vérifier côté admin que le véhicule est hors ligne

**Attendu** :
- [ ] Indicateur vert quand connecté
- [ ] Animation de pulsation
- [ ] Passage au rouge à la déconnexion
- [ ] WebSocket émet "vehicle-disconnect"
- [ ] Admin voit le véhicule hors ligne

### Test 13: Responsive Design
**Actions** :
1. Redimensionner la fenêtre
2. Tester sur mobile (DevTools)

**Attendu** :
- [ ] Desktop : 4 colonnes pour stats
- [ ] Tablet : 2 colonnes
- [ ] Mobile : 1 colonne
- [ ] Navigation adaptative
- [ ] Boutons accessibles
- [ ] Texte lisible

### Test 14: Accessibilité
**Actions** :
1. Naviguer au clavier (Tab)
2. Utiliser un lecteur d'écran

**Attendu** :
- [ ] Focus visible sur tous les éléments
- [ ] Labels ARIA présents
- [ ] Ordre de tabulation logique
- [ ] Contraste suffisant
- [ ] Textes alternatifs

## 🐛 Bugs Connus à Vérifier
- [ ] Vérifier que les mises à jour s'installent réellement
- [ ] Tester la reconnexion après perte de réseau
- [ ] Vérifier les fuites mémoire (notifications)
- [ ] Tester avec plusieurs véhicules simultanément

## 📊 Métriques de Performance
- [ ] Temps de chargement initial < 2s
- [ ] Animation fluide (60 FPS)
- [ ] Latence WebSocket < 100ms
- [ ] Consommation mémoire stable

## 🔧 Dépannage

### Le cockpit ne se connecte pas
1. Vérifier que le serveur Node.js tourne (port 3000)
2. Vérifier MongoDB
3. Vérifier la console navigateur (F12)
4. Vérifier que le VIN existe dans la base

### Les mises à jour ne s'affichent pas
1. Vérifier `/api/fota/updates/:vin`
2. Créer des mises à jour depuis l'admin
3. Vérifier la console pour erreurs API

### Les notifications ne s'affichent pas
1. Vérifier la console JavaScript
2. Vérifier que `#notifications-container` existe
3. Tester manuellement : `showNotification('Test', 'Message', 'info')`

### WebSocket ne se connecte pas
1. Vérifier Socket.IO dans la console
2. Vérifier le port du serveur
3. Vérifier les CORS
4. Tester : `socket.connected` dans la console

## ✅ Checklist Finale
- [ ] Tous les tests passent
- [ ] Aucune erreur console
- [ ] Performance acceptable
- [ ] Design cohérent
- [ ] Fonctionnalités complètes
- [ ] Documentation à jour
