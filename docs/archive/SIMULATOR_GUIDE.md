# 🧪 Guide du Simulateur de Véhicule

Le simulateur permet de tester le système FOTA avec différents scénarios réalistes.

## Utilisation de Base

```bash
# Simulateur normal
node simulator/vehicle-simulator.js KEMET-EZO-2024-1234

# Avec VIN généré automatiquement
node simulator/vehicle-simulator.js
```

## Modes de Simulation

### 1. Mode Normal (par défaut)
Simulation standard avec comportement aléatoire :
- Mouvement aléatoire
- Charge/décharge normale
- Réseau stable (50-100%)

```bash
node simulator/vehicle-simulator.js KEMET-EZO-2024-1234
```

### 2. Mode Réseau Faible
Simule un véhicule avec une connexion réseau faible (10-35%) :
- Idéal pour tester les mises à jour avec conditions réseau strictes

```bash
node simulator/vehicle-simulator.js KEMET-EZO-2024-1234 --weak-network
# ou
node simulator/vehicle-simulator.js KEMET-EZO-2024-1234 -w
```

### 3. Mode Décharge
Simule un véhicule en décharge de batterie :
- Batterie initiale : 30%
- Véhicule en mouvement
- Batterie diminue progressivement

```bash
node simulator/vehicle-simulator.js KEMET-EZO-2024-1234 --discharging
# ou
node simulator/vehicle-simulator.js KEMET-EZO-2024-1234 -d
```

### 4. Mode Charge
Simule un véhicule en charge :
- Batterie initiale : 50%
- Véhicule à l'arrêt
- Batterie augmente progressivement
- Charge nocturne si entre 22h-6h

```bash
node simulator/vehicle-simulator.js KEMET-EZO-2024-1234 --charging
# ou
node simulator/vehicle-simulator.js KEMET-EZO-2024-1234 -c
```

## Fonctionnalités du Simulateur

### Démarrage Automatique
Le simulateur simule automatiquement le démarrage du véhicule :
- Réseau à 0% au démarrage
- Augmentation progressive jusqu'à 50%
- Puis ajustement selon le mode sélectionné

### Simulation Continue
- **Mise à jour toutes les 5 secondes** : État du véhicule (mouvement, charge, batterie, réseau)
- **Dégradation toutes les 30 secondes** : Réduction progressive de la durée de vie

### Réception de Mises à Jour FOTA
Le simulateur :
1. Vérifie automatiquement les conditions requises
2. Simule le téléchargement (5-10 secondes)
3. Simule l'installation (3-5 secondes)
4. Met à jour le firmware si réussi

## Exemples d'Utilisation

### Tester une mise à jour avec réseau faible
```bash
# Terminal 1 : Lancer le simulateur en mode réseau faible
node simulator/vehicle-simulator.js KEMET-EZO-2024-1234 --weak-network

# Terminal 2 : Via l'interface admin, créer une mise à jour avec minNetworkCoverage: 50%
# La mise à jour devrait échouer car le réseau est trop faible
```

### Tester une mise à jour nécessitant la charge
```bash
# Terminal 1 : Lancer le simulateur en mode charge
node simulator/vehicle-simulator.js KEMET-EZO-2024-1234 --charging

# Terminal 2 : Via l'interface admin, créer une mise à jour avec requiresCharging: true
# La mise à jour devrait réussir car le véhicule est en charge
```

### Tester avec plusieurs véhicules
```bash
# Terminal 1
node simulator/vehicle-simulator.js KEMET-EZO-2024-0001

# Terminal 2
node simulator/vehicle-simulator.js KEMET-RED-2024-0002 --weak-network

# Terminal 3
node simulator/vehicle-simulator.js KEMET-SIL-2024-0003 --charging
```

## États Simulés

| État | Description |
|------|-------------|
| `isStarting` | Véhicule en cours de démarrage |
| `isMoving` | Véhicule en mouvement |
| `isCharging` | Véhicule en charge |
| `isNightCharging` | Charge nocturne (22h-6h) |
| `battery` | Niveau de batterie (0-100%) |
| `networkCoverage` | Couverture réseau (0-100%) |
| `health` | Santé du système (0-100%) |
| `lifetime` | Durée de vie restante (0-100%) |

## Dépannage

### Le simulateur ne se connecte pas
- Vérifiez que le serveur est démarré : `npm start`
- Vérifiez l'URL dans `vehicle-simulator.js` (par défaut : `http://localhost:3000`)

### Le véhicule n'apparaît pas dans l'interface
- Le véhicule est créé automatiquement s'il n'existe pas
- Vérifiez la connexion MongoDB
- Actualisez l'interface admin

### Les mises à jour ne sont pas reçues
- Vérifiez que le WebSocket est connecté (message "✅ Connecté au serveur")
- Vérifiez que le VIN correspond dans l'interface admin
- Consultez les logs du simulateur
