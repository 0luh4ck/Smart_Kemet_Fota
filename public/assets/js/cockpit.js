/**
 * KEMET Digital Twin Cockpit
 * Enterprise-Grade Automotive Interface
 * Version 2.0 - 2026
 */

// === Configuration ===
const CONFIG = {
    API_URL: 'http://localhost:3000/api',
    WS_URL: 'http://localhost:3000',
    GAUGE_CIRCUMFERENCE: 339.3,
    CHARGE_RATE: 2,
    CHARGE_INTERVAL: 300,
    SIM_INTERVAL: 1000
};

// === State ===
let socket = null;
let currentVehicle = null;
let notifications = [];
let chargeIntervalId = null;
let simulationIntervalId = null;

// === Initialize ===
document.addEventListener('DOMContentLoaded', () => {
    initSocket();
    initTheme();
    initFOTANotifications();
    checkSavedVehicle();
    checkForcedUpdates();

    // Vérifier périodiquement les mises à jour forcées
    setInterval(checkForcedUpdates, 5000);

    // Écouter les notifications FOTA
    window.addEventListener('fota-notification', handleFOTANotification);
});

// === Industrial FOTA ===
function initFOTANotifications() {
    // Écouter les notifications du système industriel
    window.addEventListener('fota-notification', (e) => {
        handleFOTANotification(e);
    });

    // Vérifier les notifications non lues au démarrage
    checkPendingNotifications();
}

function handleFOTANotification(event) {
    const notification = event.detail;

    if (notification.type === 'forced') {
        // Mise à jour obligatoire - Mode forcé
        startForcedUpdate(notification);
    } else if (notification.type === 'optional') {
        // Mise à jour optionnelle - Notification
        showUpdateNotification(notification);
    }
}

function checkForcedUpdates() {
    if (!currentVehicle) return;

    const hasForced = IndustrialFOTA.hasForcedUpdate(currentVehicle.vin);
    if (hasForced) {
        const forced = IndustrialFOTA.getForcedUpdates();
        const updates = IndustrialFOTA.getUpdates();
        const forcedUpdate = updates.find(u => forced.includes(u.id) && u.status === 'active');

        const modal = document.getElementById('forcedUpdateModal');
        if (forcedUpdate && modal && modal.style.display !== 'block') {
            startForcedUpdate({
                updateId: forcedUpdate.id,
                title: forcedUpdate.name,
                message: forcedUpdate.description,
                version: forcedUpdate.version
            });
        }
    }
}

function checkPendingNotifications() {
    if (!currentVehicle) return;

    const notifications = IndustrialFOTA.getNotifications(currentVehicle.vin);
    const unread = notifications.filter(n => !n.read && n.type === 'optional');

    unread.forEach(notif => {
        showUpdateNotification(notif);
        IndustrialFOTA.markNotificationRead(notif.id);
    });
}

// === Forced Update Mode ===
function startForcedUpdate(notification) {
    const modal = document.getElementById('forcedUpdateModal');
    const progressFill = document.getElementById('forcedProgressFill');
    const progressText = document.getElementById('forcedProgressText');

    // Bloquer le cockpit
    modal.style.display = 'flex';
    document.getElementById('cockpit-screen').style.pointerEvents = 'none';
    document.getElementById('cockpit-screen').style.opacity = '0.3';

    // Simuler l'installation
    let progress = 0;
    const messages = [
        'Préparation du firmware...',
        'Téléchargement du package...',
        'Vérification de l\'intégrité...',
        'Installation du firmware...',
        'Mise à jour de la configuration...',
        'Finalisation...'
    ];

    const interval = setInterval(() => {
        progress += Math.random() * 8 + 2;

        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);

            progressText.textContent = 'Mise à jour terminée - Redémarrage du système...';

            setTimeout(() => {
                // Compléter la mise à jour
                if (notification.updateId) {
                    IndustrialFOTA.completeForcedUpdate(notification.updateId, currentVehicle?.vin);
                }

                modal.style.display = 'none';
                document.getElementById('cockpit-screen').style.pointerEvents = 'auto';
                document.getElementById('cockpit-screen').style.opacity = '1';

                addNotification('success', 'Mise à jour terminée', 'Le système a été mis à jour avec succès');

                // Recharger les données
                if (currentVehicle) {
                    renderVehicleData();
                }
            }, 2000);
        } else {
            const messageIndex = Math.floor((progress / 100) * messages.length);
            progressText.textContent = `${messages[messageIndex]} ${Math.round(progress)}%`;
        }

        progressFill.style.width = `${progress}%`;
    }, 500);
}

// === Optional Update Notification ===
function showUpdateNotification(notification) {
    // Créer une popup stylisée
    const popup = document.createElement('div');
    popup.className = 'update-popup';
    popup.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        width: 350px;
        background: var(--bg-card);
        border: 2px solid var(--accent);
        border-radius: var(--radius-lg);
        padding: var(--space-lg);
        z-index: 10000;
        box-shadow: 0 10px 40px rgba(0, 77, 64, 0.3);
        animation: slideIn 0.3s ease;
    `;

    popup.innerHTML = `
        <div style="display: flex; align-items: center; gap: var(--space-md); margin-bottom: var(--space-md);">
            <div style="font-size: 2rem;">📦</div>
            <div>
                <h3 style="margin: 0; color: var(--accent-bright); font-size: 1.1rem;">Nouvelle mise à jour disponible</h3>
                <p style="margin: var(--space-xs) 0 0 0; color: var(--text-secondary); font-size: 0.85rem;">${notification.title || notification.message}</p>
            </div>
        </div>
        ${notification.version ? `<p style="color: var(--text-muted); font-size: 0.8rem; margin-bottom: var(--space-md);">Version ${notification.version}</p>` : ''}
        <div style="display: flex; gap: var(--space-sm);">
            <button class="btn-update-accept" style="flex: 1; padding: var(--space-sm); background: var(--accent); border: none; border-radius: var(--radius-sm); color: white; cursor: pointer; font-weight: 600;">
                Installer maintenant
            </button>
            <button class="btn-update-dismiss" style="padding: var(--space-sm) var(--space-md); background: transparent; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); color: var(--text-secondary); cursor: pointer;">
                Plus tard
            </button>
        </div>
    `;

    document.body.appendChild(popup);

    // Gestionnaires d'événements
    popup.querySelector('.btn-update-accept').onclick = () => {
        if (notification.updateId) {
            installUpdate(notification.updateId);
        }
        popup.remove();
    };

    popup.querySelector('.btn-update-dismiss').onclick = () => {
        popup.remove();
    };

    // Auto-fermeture après 10 secondes
    setTimeout(() => {
        if (popup.parentNode) {
            popup.style.opacity = '0';
            popup.style.transition = 'opacity 0.3s';
            setTimeout(() => popup.remove(), 300);
        }
    }, 10000);
}

// === SOH Deterioration ===
let sohDeteriorationInterval = null;
let simulatedTemperature = 25;
let simulatedSpeed = 0;

function startSOHDeterioration() {
    if (sohDeteriorationInterval) return;

    sohDeteriorationInterval = setInterval(() => {
        if (!currentVehicle || currentVehicle.isCharging) return;

        // Température simulée basée sur la vitesse et l'état
        if (currentVehicle.isMoving) {
            simulatedSpeed = Math.max(simulatedSpeed || 0, 60); // Simuler vitesse moyenne
            simulatedTemperature = Math.min(60, simulatedTemperature + Math.random() * 2);
        } else {
            simulatedTemperature = Math.max(25, simulatedTemperature - Math.random() * 1);
            simulatedSpeed = 0;
        }

        // Détérioration du SOH basée sur vitesse et température
        // Plus la vitesse est élevée et la température haute, plus la dégradation est rapide
        const speedFactor = simulatedSpeed > 100 ? 0.05 : (simulatedSpeed > 60 ? 0.02 : 0.01);
        const tempFactor = simulatedTemperature > 50 ? 0.03 : (simulatedTemperature > 40 ? 0.015 : 0.005);
        const deterioration = (speedFactor + tempFactor) * (1 + Math.random() * 0.5);

        // Appliquer la détérioration seulement si le véhicule est en mouvement
        if (currentVehicle.isMoving && currentVehicle.health > 30) {
            currentVehicle.health = Math.max(30, currentVehicle.health - deterioration);

            // Mettre à jour aussi le lifetime
            if (currentVehicle.lifetime) {
                currentVehicle.lifetime = Math.max(30, currentVehicle.lifetime - deterioration * 0.5);
            }

            renderVehicleData();
        }
    }, 2000); // Mise à jour toutes les 2 secondes
}

function stopSOHDeterioration() {
    if (sohDeteriorationInterval) {
        clearInterval(sohDeteriorationInterval);
        sohDeteriorationInterval = null;
    }
}

// === Theme ===
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        document.getElementById('themeIcon').textContent = '☀️';
    }
}

function toggleTheme() {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    document.getElementById('themeIcon').textContent = isLight ? '☀️' : '🌙';
}

// === Socket Connection ===
function initSocket() {
    socket = io(CONFIG.WS_URL);

    socket.on('connect', () => {
        console.log('[WS] Connected');
    });

    socket.on('disconnect', () => {
        console.log('[WS] Disconnected');
        updateConnectionStatus(false);
    });

    socket.on('vehicle-status-update', (data) => {
        if (currentVehicle && data.vin === currentVehicle.vin) {
            Object.assign(currentVehicle, data);
            renderVehicleData();
        }
    });

    socket.on('fota-command', (data) => {
        addNotification('update', 'FOTA Update Available', `${data.name} v${data.version}`);
        loadUpdates();
    });

    socket.on('features-updated', () => {
        addNotification('info', 'Modules Updated', 'Feature configuration has changed');
        loadFeatures();
    });

    socket.on('ia-notification', (data) => {
        addNotification('ia', data.title, data.message);
    });
}

// === Vehicle Connection ===
function checkSavedVehicle() {
    const savedVin = localStorage.getItem('vehicleVin');
    if (savedVin) {
        document.getElementById('connectVinInput').value = savedVin;
    }
}

async function connectVehicle() {
    const vin = document.getElementById('connectVinInput').value.trim();

    if (!vin) {
        addNotification('warning', 'Input Required', 'Please enter a valid VIN');
        return;
    }

    try {
        const response = await fetch(`${CONFIG.API_URL}/vehicles/${vin}`);
        const data = await response.json();

        if (data.success) {
            currentVehicle = data.vehicle;
            localStorage.setItem('vehicleVin', vin);

            socket.emit('vehicle-register', { vin });

            showCockpit();
            renderVehicleData();
            loadUpdates();
            loadFeatures();
            triggerExperienceAdvisor(vin);

            // Vérifier les mises à jour forcées
            checkForcedUpdates();

            // Vérifier les notifications
            checkPendingNotifications();

            // Démarrer la détérioration du SOH
            startSOHDeterioration();

            addNotification('info', 'Vehicle Connected', `Digital Twin active for ${vin}`);
        } else {
            addNotification('error', 'Connection Failed', 'Vehicle not found in database');
        }
    } catch (error) {
        console.error('[API] Connection error:', error);
        addNotification('error', 'Network Error', 'Unable to connect to server');
    }
}

function disconnectVehicle() {
    stopSimulation();
    stopCharging();
    stopSOHDeterioration();

    currentVehicle = null;
    localStorage.removeItem('vehicleVin');

    document.getElementById('connection-screen').style.display = 'flex';
    document.getElementById('cockpit-screen').style.display = 'none';
}

function showCockpit() {
    document.getElementById('connection-screen').style.display = 'none';
    document.getElementById('cockpit-screen').style.display = 'flex';
}

// === Render Functions ===
function renderVehicleData() {
    if (!currentVehicle) return;

    const v = currentVehicle;

    // Header
    document.getElementById('vehicleVin').textContent = v.vin;
    updateConnectionStatus(v.isOnline);
    updateSystemStatus(v.status);

    // Vehicle state
    const states = [];
    if (v.isMoving) states.push('In Motion');
    if (v.isCharging) states.push('Charging');
    if (v.isNightCharging) states.push('Night Charge');
    if (!v.isMoving && !v.isCharging) states.push('Standby Mode');
    document.getElementById('vehicleState').textContent = states.join(' • ');

    // Update halo
    const halo = document.getElementById('systemHalo');
    const allOk = v.health >= 90 && v.battery >= 60 && v.isOnline;
    halo.classList.toggle('active', allOk);

    // Vehicle image
    updateVehicleImage(v.type);

    // Gauges
    updateGauge('healthGauge', 'healthLevel', v.health);
    updateGauge('batteryGauge', 'batteryLevel', v.battery);

    // Network
    updateNetworkBars(v.networkCoverage);
    document.getElementById('networkLevel').textContent = v.networkCoverage;

    // Lifetime
    const lifetime = v.lifetime || 100;
    document.getElementById('lifetimeBar').style.width = `${lifetime}%`;
    document.getElementById('lifetimeLevel').textContent = lifetime.toFixed(1);
    document.getElementById('totalKm').textContent = `${v.totalKm || 0} km`;
    document.getElementById('drivingHours').textContent = `${v.drivingHours || 0}h`;

    // Firmware
    document.getElementById('currentFirmware').textContent = v.currentFirmware || '1.0.0';
}

function updateGauge(gaugeId, valueId, value) {
    const gauge = document.getElementById(gaugeId);
    const valueEl = document.getElementById(valueId);

    if (gauge && valueEl) {
        const offset = CONFIG.GAUGE_CIRCUMFERENCE - (CONFIG.GAUGE_CIRCUMFERENCE * value / 100);
        gauge.style.strokeDashoffset = offset;
        valueEl.textContent = Math.round(value);
    }
}

function updateNetworkBars(coverage) {
    const bars = document.querySelectorAll('.signal-bars .bar');
    const activeBars = Math.ceil(coverage / 20);

    bars.forEach((bar, index) => {
        bar.classList.toggle('active', index < activeBars);
    });
}

function updateConnectionStatus(isOnline) {
    const badge = document.getElementById('connectionBadge');
    const text = document.getElementById('connectionText');

    badge.classList.toggle('online', isOnline);
    text.textContent = isOnline ? 'Connected' : 'Offline';
}

function updateSystemStatus(status) {
    const el = document.getElementById('vehicleStatus');
    el.textContent = status || 'UNKNOWN';
    el.className = 'system-status';

    if (status === 'OPTIMAL' || status === 'STABLE') {
        el.classList.add('optimal');
    } else if (status === 'ATTENTION') {
        el.classList.add('attention');
    } else if (status === 'CRITIQUE') {
        el.classList.add('critical');
    }
}

function updateVehicleImage(type) {
    const img = document.getElementById('heroVehicleImg');
    if (!img) return;

    const images = {
        'EZO': 'assets/images/GEZO1.png',
        'RED': 'assets/images/GRED.png',
        'SIL': 'assets/images/GSILVER.png'
    };

    img.src = images[type] || 'assets/images/GEZO1.png';
}

// === Charging System ===
function startCharging() {
    if (!currentVehicle) return;
    if (currentVehicle.battery >= 100) {
        addNotification('info', 'Battery Full', 'Vehicle is already at 100%');
        return;
    }

    if (chargeIntervalId) {
        clearInterval(chargeIntervalId);
    }

    currentVehicle.isCharging = true;
    currentVehicle.isMoving = false;
    addNotification('info', 'Fast Charge Initiated', 'High-power connection established');

    chargeIntervalId = setInterval(() => {
        if (!currentVehicle || currentVehicle.battery >= 100) {
            stopCharging();
            addNotification('success', 'Charge Complete', 'Battery at 100%');
            return;
        }

        currentVehicle.battery = Math.min(100, parseFloat(currentVehicle.battery) + CONFIG.CHARGE_RATE);
        renderVehicleData();

    }, CONFIG.CHARGE_INTERVAL);
}

function stopCharging() {
    if (chargeIntervalId) {
        clearInterval(chargeIntervalId);
        chargeIntervalId = null;
    }

    if (currentVehicle) {
        currentVehicle.isCharging = false;
        renderVehicleData();
    }
}

// === Drive Simulation ===
function simulateTrip() {
    if (!currentVehicle) {
        addNotification('warning', 'No Vehicle', 'Connect a vehicle first');
        return;
    }

    stopSimulation();
    stopCharging();

    currentVehicle.isMoving = true;
    currentVehicle.isCharging = false;

    // Initialiser la vitesse simulée pour la détérioration du SOH
    simulatedSpeed = 60;
    simulatedTemperature = 35;

    addNotification('ia', 'Simulation Started', 'AI monitoring drive parameters');

    let steps = 40;

    simulationIntervalId = setInterval(() => {
        if (!currentVehicle || steps <= 0) {
            stopSimulation();
            simulatedSpeed = 0;
            simulatedTemperature = 25;
            addNotification('ia', 'Simulation Complete', 'Drive analysis available');
            return;
        }

        steps--;

        const speed = Math.floor(Math.random() * 130);
        simulatedSpeed = speed; // Mettre à jour pour la détérioration du SOH
        document.getElementById('simSpeed').textContent = speed;

        // Température basée sur la vitesse
        simulatedTemperature = Math.min(60, 25 + (speed / 130) * 35);

        const consumption = speed > 100 ? 1.5 : 0.5;
        currentVehicle.battery = Math.max(0, currentVehicle.battery - consumption);
        // La détérioration du SOH est maintenant gérée par startSOHDeterioration()

        renderVehicleData();

        if (steps % 10 === 0) {
            addNotification('ia', 'AI Monitor', `Speed: ${speed}km/h • Battery: ${Math.round(currentVehicle.battery)}% • Temp: ${Math.round(simulatedTemperature)}°C`);
        }

    }, CONFIG.SIM_INTERVAL);
}

function stopSimulation() {
    if (simulationIntervalId) {
        clearInterval(simulationIntervalId);
        simulationIntervalId = null;
    }

    document.getElementById('simSpeed').textContent = '0';

    if (currentVehicle) {
        currentVehicle.isMoving = false;
        renderVehicleData();
    }
}

// === Data Loaders ===
async function loadUpdates() {
    if (!currentVehicle) return;

    try {
        const response = await fetch(`${CONFIG.API_URL}/fota/vehicle/${currentVehicle.vin}/history`);
        const data = await response.json();

        if (data.success && data.history?.length > 0) {
            renderTimeline(data.history);
        } else {
            document.getElementById('timelineContainer').innerHTML =
                '<p class="timeline-empty">No recent updates</p>';
        }
    } catch (error) {
        console.error('[API] Updates error:', error);
    }
}

function renderTimeline(history) {
    const container = document.getElementById('timelineContainer');
    const recent = history.slice(-5).reverse();

    container.innerHTML = recent.map(item => `
        <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-content">
                <div class="timeline-title">Firmware v${item.firmwareVersion}</div>
                <div class="timeline-meta">${item.status} • ${formatDate(item.completedAt)}</div>
            </div>
        </div>
    `).join('');
}

async function loadFeatures() {
    if (!currentVehicle) return;

    const container = document.getElementById('features-container');

    if (currentVehicle.features?.length > 0) {
        container.innerHTML = currentVehicle.features.map(f => `
            <div class="feature-item">
                <div class="feature-info">
                    <span class="feature-name">${f.name}</span>
                    <span class="feature-version">v${f.version}</span>
                </div>
                <span class="feature-status ${f.enabled ? 'enabled' : 'disabled'}">
                    ${f.enabled ? 'Active' : 'Inactive'}
                </span>
            </div>
        `).join('');
    } else {
        container.innerHTML = '<p class="features-empty">No modules installed</p>';
    }
}

async function triggerExperienceAdvisor(vin) {
    try {
        await fetch(`${CONFIG.API_URL}/ai/experience-advisor/${vin}`, {
            method: 'POST'
        });
    } catch (error) {
        console.error('[API] Experience advisor error:', error);
    }
}

// === FOTA Updates from Cockpit ===
let availableUpdates = [];

async function checkForUpdates() {
    if (!currentVehicle) {
        addNotification('warning', 'No Vehicle', 'Connect a vehicle first');
        return;
    }

    addNotification('info', 'Checking Updates', 'Scanning for available firmware...');

    try {
        const response = await fetch(`${CONFIG.API_URL}/fota/all`);
        const data = await response.json();

        if (data.success && data.updates?.length > 0) {
            availableUpdates = data.updates.filter(u => u.status === 'active');
            renderAvailableUpdates();
            addNotification('success', 'Updates Found', `${availableUpdates.length} update(s) available`);
        } else {
            document.getElementById('availableUpdates').innerHTML =
                '<p style="color: var(--text-muted); font-size: 0.8rem; text-align: center; padding: var(--space-md);">No updates available</p>';
            addNotification('info', 'Up to Date', 'Your vehicle firmware is current');
        }
    } catch (error) {
        console.error('[API] Check updates error:', error);
        addNotification('error', 'Error', 'Failed to check for updates');
    }
}

function renderAvailableUpdates() {
    const container = document.getElementById('availableUpdates');

    if (availableUpdates.length === 0) {
        container.innerHTML = '<p style="color: var(--text-muted); font-size: 0.8rem; text-align: center;">No updates available</p>';
        return;
    }

    const priorityColors = {
        low: '#2196f3',
        medium: '#ffc107',
        high: '#ff9800',
        critical: '#f44336'
    };

    container.innerHTML = availableUpdates.slice(0, 3).map(update => `
        <div class="update-available-item" id="update-item-${update.updateId}">
            <div class="update-available-header">
                <span class="update-available-name">${update.name}</span>
                <span class="update-available-version">v${update.version}</span>
            </div>
            <div class="update-available-desc">${update.description}</div>
            <div class="update-available-meta">
                <span>${update.size} MB</span>
                <span style="color: ${priorityColors[update.priority]}">${update.priority.toUpperCase()}</span>
            </div>
            <button class="btn-install-update" onclick="installUpdate('${update.updateId}')">
                Install Update
            </button>
            <div class="update-progress" id="progress-${update.updateId}" style="display: none;">
                <div class="update-progress-bar">
                    <div class="update-progress-fill" id="progress-fill-${update.updateId}"></div>
                </div>
                <div class="update-progress-text" id="progress-text-${update.updateId}">Preparing...</div>
            </div>
        </div>
    `).join('');
}

async function installUpdate(updateId) {
    if (!currentVehicle) return;

    const btn = document.querySelector(`#update-item-${updateId} .btn-install-update`);
    const progressDiv = document.getElementById(`progress-${updateId}`);
    const progressFill = document.getElementById(`progress-fill-${updateId}`);
    const progressText = document.getElementById(`progress-text-${updateId}`);

    // Disable button and show progress
    btn.disabled = true;
    btn.textContent = 'Installing...';
    progressDiv.style.display = 'block';

    addNotification('info', 'Update Started', 'Downloading and installing firmware...');

    try {
        // Start deployment
        const response = await fetch(`${CONFIG.API_URL}/fota/deploy/${updateId}/${currentVehicle.vin}`, {
            method: 'POST'
        });

        const data = await response.json();

        if (data.success) {
            // Simulate installation progress
            let progress = 0;
            const progressInterval = setInterval(() => {
                progress += Math.random() * 15;
                if (progress >= 100) {
                    progress = 100;
                    clearInterval(progressInterval);

                    progressText.textContent = 'Installation complete!';
                    btn.textContent = 'Installed ✓';

                    addNotification('success', 'Update Complete', 'Firmware has been updated successfully');

                    // Refresh updates
                    setTimeout(() => {
                        loadUpdates();
                        checkForUpdates();
                    }, 2000);
                } else {
                    progressText.textContent = `Installing... ${Math.round(progress)}%`;
                }
                progressFill.style.width = `${progress}%`;
            }, 500);
        } else {
            btn.disabled = false;
            btn.textContent = 'Install Update';
            progressDiv.style.display = 'none';

            const errorMsg = data.reasons ? data.reasons.join(', ') : (data.error || 'Installation failed');
            addNotification('error', 'Update Failed', errorMsg);
        }
    } catch (error) {
        console.error('[API] Install update error:', error);
        btn.disabled = false;
        btn.textContent = 'Install Update';
        progressDiv.style.display = 'none';
        addNotification('error', 'Error', 'Failed to install update');
    }
}

// === Notifications ===
function addNotification(type, title, message) {
    const notification = {
        type,
        title,
        message,
        timestamp: new Date()
    };

    notifications.unshift(notification);
    if (notifications.length > 10) notifications.pop();

    renderNotifications();
    showToast(notification);
}

function renderNotifications() {
    const container = document.getElementById('notifications-container');

    if (notifications.length === 0) {
        container.innerHTML = '<p class="notifications-empty">No notifications</p>';
        return;
    }

    container.innerHTML = notifications.map(n => `
        <div class="notification-item ${n.type}">
                <div class="notification-content">
                <div class="notification-title">${n.type === 'ia' ? '🧠 ' : ''}${n.title}</div>
                <div class="notification-message">${n.message}</div>
            </div>
            <div class="notification-time">${formatTime(n.timestamp)}</div>
        </div>
    `).join('');
}

function showToast(notification) {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        padding: 12px 20px;
        background: rgba(10, 10, 10, 0.95);
        backdrop-filter: blur(20px);
        border: 1px solid var(--accent);
        border-radius: 8px;
        color: #fff;
        font-size: 0.85rem;
        z-index: 10000;
        max-width: 300px;
        box-shadow: 0 10px 40px rgba(0, 77, 64, 0.3);
        animation: slideIn 0.3s ease;
    `;

    toast.innerHTML = `<strong style="color: #00897b;">${notification.title}</strong><br>
                       <span style="opacity: 0.7; font-size: 0.75rem;">${notification.message}</span>`;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// === Utilities ===
function formatTime(date) {
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return 'Now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return new Date(date).toLocaleDateString();
}

function formatDate(date) {
    if (!date) return 'Pending';
    return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// === Periodic Status Update ===
setInterval(() => {
    if (currentVehicle && socket?.connected) {
        socket.emit('vehicle-status', {
            vin: currentVehicle.vin,
            status: currentVehicle.status,
            battery: currentVehicle.battery,
            networkCoverage: currentVehicle.networkCoverage,
            isCharging: currentVehicle.isCharging,
            isMoving: currentVehicle.isMoving
        });
    }
}, 5000);

// === CSS Animation Keyframes ===
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
