// Gestion du thème (clair/sombre)
let currentTheme = localStorage.getItem('adminTheme') || 'dark';

// Variables de thème
const themes = {
    dark: {
        '--primary-bg': '#0a0e17',
        '--secondary-bg': '#0f1729',
        '--card-bg': '#1a1f35',
        '--text-primary': '#e2e8f0',
        '--text-secondary': '#94a3b8',
        '--text-muted': '#64748b',
        '--border-color': 'rgba(0, 255, 136, 0.2)',
        '--border-solid': '#1e293b'
    },
    light: {
        '--primary-bg': '#ffffff',
        '--secondary-bg': '#f8f9fa',
        '--card-bg': '#ffffff',
        '--text-primary': '#1a1a1a',
        '--text-secondary': '#666666',
        '--text-muted': '#999999',
        '--border-color': '#e0e0e0',
        '--border-solid': '#e0e0e0'
    }
};

// Appliquer le thème
function applyTheme(theme) {
    const root = document.documentElement;
    const themeVars = themes[theme];

    Object.keys(themeVars).forEach(key => {
        root.style.setProperty(key, themeVars[key]);
    });

    currentTheme = theme;
    localStorage.setItem('adminTheme', theme);

    // Mettre à jour l'icône
    const icon = document.getElementById('themeIcon');
    const text = document.getElementById('themeText');
    if (icon && text) {
        if (theme === 'dark') {
            icon.textContent = '🌙';
            text.textContent = 'Mode Sombre';
        } else {
            icon.textContent = '☀️';
            text.textContent = 'Mode Clair';
        }
    }
}

// Toggle thème
function toggleTheme() {
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
}

// Appliquer le thème au chargement
document.addEventListener('DOMContentLoaded', () => {
    applyTheme(currentTheme);
});

// Configuration
const API_URL = window.location.origin;
let socket;
let vehicles = [];
let updates = [];
let updateCheckInterval;

// Mises à jour prédéfinies
const predefinedUpdates = [
    {
        name: 'Optimisation Batterie v2.1',
        description: 'Améliore l\'autonomie de 15% grâce à une gestion intelligente de la charge',
        version: '2.1.0',
        size: 45,
        url: 'https://updates.kemet.com/battery-opt-2.1.pkg',
        priority: 'critical',
        estimatedTime: 8,
        conditions: {
            minBattery: 30,
            minNetwork: 60,
            requiresStopped: true,
            requiresCharging: false,
            requiresNightCharging: false
        }
    },
    {
        name: 'Sécurité Critique - Patch CVE-2026',
        description: 'Correction de vulnérabilités de sécurité critiques',
        version: '1.5.2',
        size: 28,
        url: 'https://updates.kemet.com/security-patch-1.5.2.pkg',
        priority: 'critical',
        estimatedTime: 5,
        conditions: {
            minBattery: 20,
            minNetwork: 50,
            requiresStopped: true,
            requiresCharging: false,
            requiresNightCharging: false
        }
    },
    {
        name: 'Système de Navigation Amélioré',
        description: 'Nouvelle interface de navigation avec trafic en temps réel',
        version: '3.0.0',
        size: 120,
        url: 'https://updates.kemet.com/nav-3.0.pkg',
        priority: 'high',
        estimatedTime: 15,
        conditions: {
            minBattery: 40,
            minNetwork: 70,
            requiresStopped: true,
            requiresCharging: true,
            requiresNightCharging: false
        }
    },
    {
        name: 'Conduite Autonome Level 3',
        description: 'Activation de la conduite autonome de niveau 3 sur autoroute',
        version: '4.0.0',
        size: 250,
        url: 'https://updates.kemet.com/autonomous-4.0.pkg',
        priority: 'medium',
        estimatedTime: 25,
        conditions: {
            minBattery: 50,
            minNetwork: 80,
            requiresStopped: true,
            requiresCharging: true,
            requiresNightCharging: true
        }
    }
];

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    initializeSocket();
    loadVehicles();
    loadUpdates();
    displayPredefinedUpdates();
    showSection('fleet');

    // Vérifier les nouvelles mises à jour toutes les 10 minutes
    updateCheckInterval = setInterval(checkForNewUpdates, 10 * 60 * 1000);

    // Vérification initiale après 5 secondes
    setTimeout(checkForNewUpdates, 5000);
});

// Initialisation WebSocket
function initializeSocket() {
    socket = io(API_URL);

    socket.on('connect', () => {
        console.log('✅ Admin connecté au serveur');
    });

    socket.on('vehicle-status-update', (data) => {
        updateVehicleStatus(data);
    });

    socket.on('new-update-available', (update) => {
        notifyNewUpdate(update);
    });
}

// Vérifier les nouvelles mises à jour
function checkForNewUpdates() {
    // Simuler la vérification de nouvelles mises à jour
    const hasNewUpdate = Math.random() > 0.7; // 30% de chance

    if (hasNewUpdate) {
        const randomUpdate = predefinedUpdates[Math.floor(Math.random() * predefinedUpdates.length)];
        notifyNewUpdate(randomUpdate);
    }
}

// Notifier une nouvelle mise à jour
function notifyNewUpdate(update) {
    // Afficher une notification
    showNotification(
        '🔔 Nouvelle Mise à Jour Disponible',
        `${update.name} (v${update.version}) est maintenant disponible. Priorité: ${update.priority.toUpperCase()}`,
        update.priority === 'critical' ? 'error' : 'info'
    );

    // Mettre à jour le compteur
    updatePendingUpdatesCount();
}

// Afficher les mises à jour prédéfinies
function displayPredefinedUpdates() {
    const container = document.getElementById('predefined-updates');
    if (!container) return;

    container.innerHTML = predefinedUpdates.map((update, index) => `
        <div class="predefined-update-card" onclick="deployPredefinedUpdate(${index})">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px;">
                <h4 style="margin: 0; color: var(--green-accent); font-family: 'Orbitron', sans-serif; font-size: 16px;">
                    ${update.name}
                </h4>
                <span class="update-badge ${update.priority}" style="
                    padding: 4px 12px;
                    border-radius: 12px;
                    font-size: 10px;
                    font-weight: 700;
                    letter-spacing: 1px;
                    text-transform: uppercase;
                    ${update.priority === 'critical' ? 'background: rgba(255, 68, 68, 0.2); color: #ff4444; border: 1px solid #ff4444;' :
            update.priority === 'high' ? 'background: rgba(255, 215, 0, 0.2); color: #ffd700; border: 1px solid #ffd700;' :
                'background: rgba(0, 255, 136, 0.2); color: #00ff88; border: 1px solid #00ff88;'}
                ">${update.priority === 'critical' ? 'CRITIQUE' : update.priority === 'high' ? 'HAUTE' : 'MOYENNE'}</span>
            </div>
            <p style="color: var(--text-secondary); font-size: 13px; line-height: 1.5; margin-bottom: 12px;">
                ${update.description}
            </p>
            <div style="display: flex; gap: 15px; font-size: 12px; color: var(--text-muted); margin-bottom: 15px;">
                <span>📦 v${update.version}</span>
                <span>💾 ${update.size} MB</span>
                <span>⏱️ ~${update.estimatedTime} min</span>
            </div>
            <button onclick="event.stopPropagation(); deployToAllVehicles(${index})" 
                    style="width: 100%; padding: 12px; background: var(--green-accent); color: var(--primary-bg); 
                           border: none; border-radius: 8px; font-family: 'Orbitron', sans-serif; font-weight: 700; 
                           cursor: pointer; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;
                           transition: all 0.3s ease;">
                🚀 Déployer sur Tous les Véhicules
            </button>
        </div>
    `).join('');
}

// Déployer une mise à jour prédéfinie
function deployPredefinedUpdate(index) {
    const update = predefinedUpdates[index];

    // Remplir le formulaire
    document.getElementById('updateName').value = update.name;
    document.getElementById('updateDescription').value = update.description;
    document.getElementById('updateVersion').value = update.version;
    document.getElementById('updateSize').value = update.size;
    document.getElementById('updateUrl').value = update.url;
    document.getElementById('updatePriority').value = update.priority;
    document.getElementById('minBattery').value = update.conditions.minBattery;
    document.getElementById('minNetwork').value = update.conditions.minNetwork;
    document.getElementById('requiresCharging').checked = update.conditions.requiresCharging;
    document.getElementById('requiresNightCharging').checked = update.conditions.requiresNightCharging;
    document.getElementById('requiresStopped').checked = update.conditions.requiresStopped;

    // Scroller vers le formulaire
    document.getElementById('updateForm').scrollIntoView({ behavior: 'smooth' });

    showNotification('Info', `Formulaire rempli avec ${update.name}. Vous pouvez modifier et créer la mise à jour.`, 'info');
}

// Déployer sur tous les véhicules
async function deployToAllVehicles(updateIndex) {
    const update = predefinedUpdates[updateIndex];

    if (!vehicles || vehicles.length === 0) {
        showNotification('Erreur', 'Aucun véhicule disponible', 'error');
        return;
    }

    // Demander confirmation
    if (!confirm(`Déployer "${update.name}" sur ${vehicles.length} véhicule(s) ?`)) {
        return;
    }

    // Créer la mise à jour d'abord
    try {
        const response = await fetch(`${API_URL}/api/fota/updates`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: update.name,
                description: update.description,
                version: update.version,
                size: update.size * 1024 * 1024, // Convertir en bytes
                url: update.url,
                priority: update.priority,
                estimatedTime: update.estimatedTime,
                conditions: update.conditions
            })
        });

        const createdUpdate = await response.json();

        if (!createdUpdate._id) {
            throw new Error('Erreur lors de la création de la mise à jour');
        }

        // Obtenir les recommandations IA pour prioriser les véhicules
        const prioritizedVehicles = await getAIPrioritizedVehicles(createdUpdate._id);

        // Déployer sur tous les véhicules
        let successCount = 0;
        let failCount = 0;

        for (const vehicle of prioritizedVehicles) {
            try {
                const installResponse = await fetch(`${API_URL}/api/fota/install`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        vin: vehicle.vin,
                        updateId: createdUpdate._id
                    })
                });

                if (installResponse.ok) {
                    successCount++;
                } else {
                    failCount++;
                }
            } catch (error) {
                failCount++;
            }
        }

        showNotification(
            'Déploiement Terminé',
            `✅ ${successCount} réussi(s) | ❌ ${failCount} échoué(s)`,
            successCount > 0 ? 'success' : 'error'
        );

        loadVehicles();

    } catch (error) {
        console.error('Erreur déploiement:', error);
        showNotification('Erreur', 'Erreur lors du déploiement: ' + error.message, 'error');
    }
}

// Obtenir les véhicules priorisés par l'IA
async function getAIPrioritizedVehicles(updateId) {
    try {
        const response = await fetch(`${API_URL}/api/ai/prioritize-vehicles`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ updateId, vehicles })
        });

        const data = await response.json();

        if (data.prioritizedVehicles) {
            // Afficher les recommandations IA
            displayAIPriority(data.prioritizedVehicles);
            return data.prioritizedVehicles;
        }

        return vehicles;
    } catch (error) {
        console.error('Erreur IA:', error);
        return vehicles;
    }
}

// Afficher la priorisation IA
function displayAIPriority(prioritizedVehicles) {
    const highPriority = prioritizedVehicles.filter(v => v.aiPriority === 'high');
    const mediumPriority = prioritizedVehicles.filter(v => v.aiPriority === 'medium');
    const lowPriority = prioritizedVehicles.filter(v => v.aiPriority === 'low');

    let message = '🤖 Recommandations IA:\n\n';

    if (highPriority.length > 0) {
        message += `🔴 PRIORITÉ HAUTE (${highPriority.length}):\n`;
        message += highPriority.map(v => `  • ${v.vin} - ${v.aiReason}`).join('\n');
        message += '\n\n';
    }

    if (mediumPriority.length > 0) {
        message += `🟡 PRIORITÉ MOYENNE (${mediumPriority.length}):\n`;
        message += mediumPriority.slice(0, 3).map(v => `  • ${v.vin}`).join('\n');
        if (mediumPriority.length > 3) message += `\n  ... et ${mediumPriority.length - 3} autres`;
        message += '\n\n';
    }

    if (lowPriority.length > 0) {
        message += `🟢 PRIORITÉ BASSE (${lowPriority.length})`;
    }

    showNotification('Analyse IA', message, 'info');
}

// Charger les véhicules
async function loadVehicles() {
    try {
        const response = await fetch(`${API_URL}/api/vehicles`);
        vehicles = await response.json();

        displayVehicles(vehicles);
        updateStats();
    } catch (error) {
        console.error('Erreur chargement véhicules:', error);
    }
}

// Afficher les véhicules
function displayVehicles(vehiclesToDisplay) {
    const grid = document.getElementById('fleet-grid');
    if (!grid) return;

    grid.innerHTML = vehiclesToDisplay.map(vehicle => `
        <div class="vehicle-card ${vehicle.isOnline ? 'online' : 'offline'}" onclick="showVehicleDetails('${vehicle.vin}')">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                <h3 style="margin: 0; color: var(--green-accent); font-family: 'Orbitron', sans-serif; font-size: 18px;">
                    ${vehicle.vin}
                </h3>
                <span style="
                    width: 12px;
                    height: 12px;
                    border-radius: 50%;
                    background: ${vehicle.isOnline ? '#00ff88' : '#ff4444'};
                    box-shadow: 0 0 10px ${vehicle.isOnline ? '#00ff88' : '#ff4444'};
                    display: inline-block;
                "></span>
            </div>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 15px;">
                <div>
                    <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">Batterie</div>
                    <div style="color: var(--green-accent); font-family: 'Orbitron', sans-serif; font-weight: 700;">
                        ${vehicle.battery || 0}%
                    </div>
                </div>
                <div>
                    <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">Santé</div>
                    <div style="color: var(--green-accent); font-family: 'Orbitron', sans-serif; font-weight: 700;">
                        ${vehicle.status || 0}%
                    </div>
                </div>
            </div>
            <div style="font-size: 12px; color: var(--text-secondary);">
                ${vehicle.isMoving ? '🚗 En mouvement' : vehicle.isCharging ? '🔌 En charge' : '🅿️ À l\'arrêt'}
            </div>
        </div>
    `).join('');
}

// Mettre à jour les statistiques
function updateStats() {
    const total = vehicles.length;
    const online = vehicles.filter(v => v.isOnline).length;
    const avgHealth = total > 0 ? Math.round(vehicles.reduce((sum, v) => sum + (v.status || 0), 0) / total) : 0;

    document.getElementById('totalVehicles').textContent = total;
    document.getElementById('onlineVehicles').textContent = online;
    document.getElementById('avgHealth').textContent = `${avgHealth}%`;
}

// Mettre à jour le statut d'un véhicule
function updateVehicleStatus(data) {
    const vehicleIndex = vehicles.findIndex(v => v.vin === data.vin);

    if (vehicleIndex !== -1) {
        vehicles[vehicleIndex] = { ...vehicles[vehicleIndex], ...data };
        displayVehicles(vehicles);
        updateStats();
    } else if (data.isOnline === false) {
        // Véhicule déconnecté - le retirer de la liste en ligne
        loadVehicles();
    }
}

// Mettre à jour le compteur de mises à jour
function updatePendingUpdatesCount() {
    // Compter les mises à jour critiques non déployées
    const pendingCount = predefinedUpdates.filter(u => u.priority === 'critical').length;
    document.getElementById('pendingUpdates').textContent = pendingCount;
}

// Afficher une notification
function showNotification(title, message, type = 'info') {
    // Créer une notification visuelle
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: var(--card-bg);
        border: 2px solid ${type === 'error' ? '#ff4444' : type === 'success' ? '#00ff88' : '#00d9ff'};
        border-radius: 12px;
        padding: 20px;
        max-width: 400px;
        z-index: 10000;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
        animation: slideInRight 0.3s ease;
    `;

    notification.innerHTML = `
        <div style="font-family: 'Orbitron', sans-serif; font-weight: 700; margin-bottom: 8px; color: var(--text-primary);">
            ${title}
        </div>
        <div style="color: var(--text-secondary); font-size: 14px; white-space: pre-line;">
            ${message}
        </div>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Reste du code admin.js existant...
// (Garder toutes les autres fonctions existantes)
