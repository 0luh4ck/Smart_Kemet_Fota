/**
 * KEMET Mission Control - Admin Interface
 * Enterprise-Grade Fleet Management
 * Version 2.0 - 2026
 */

// === Configuration ===
const CONFIG = {
    API_URL: 'http://localhost:3000/api',
    WS_URL: 'http://localhost:3000'
};

// === State ===
let socket = null;
let vehicles = [];
let updates = [];
let features = [];
let selectedUpdateId = null;
let selectedVehicles = [];

// === Initialize ===
document.addEventListener('DOMContentLoaded', () => {
    initSocket();
    initTheme();
    initSystemLogs();
    initFOTA();
    loadVehicles();
    loadUpdates();
    loadPredefinedUpdates();
    loadFeatures();

    // Surveillance IA automatique toutes les 30 secondes
    setInterval(performAIMonitoring, 30000);
});

// === Industrial FOTA Initialization ===
function initFOTA() {
    // Écouter les événements de log
    window.addEventListener('system-log', (e) => {
        addSystemLogEntry(e.detail);
    });
}

// === System Logs ===
function initSystemLogs() {
    const logs = IndustrialFOTA.getSystemLogs();
    const container = document.getElementById('systemLogs');

    if (logs.length === 0) {
        IndustrialFOTA.addSystemLog('system', 'Système initialisé - IA prédictive active');
    }

    renderSystemLogs();
}

function renderSystemLogs() {
    const container = document.getElementById('systemLogs');
    const logs = IndustrialFOTA.getSystemLogs();

    container.innerHTML = logs.map(log => `
        <div class="log-entry">
            <span class="log-time">[${log.time}]</span>
            <span class="log-type ${log.type}">${log.type.toUpperCase()}</span>
            <span class="log-message">${log.message}</span>
        </div>
    `).join('');
}

function addSystemLogEntry(log) {
    const container = document.getElementById('systemLogs');
    if (container) {
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        entry.innerHTML = `
            <span class="log-time">[${log.time}]</span>
            <span class="log-type ${log.type}">${log.type.toUpperCase()}</span>
            <span class="log-message">${log.message}</span>
        `;
        container.insertBefore(entry, container.firstChild);

        // Scroll to top
        container.scrollTop = 0;

        // Garder max 50 entrées visibles
        while (container.children.length > 50) {
            container.removeChild(container.lastChild);
        }
    }
}

// === AI Monitoring ===
async function performAIMonitoring() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/vehicles/all`);
        const data = await response.json();

        if (data.success && data.vehicles.length > 0) {
            analyzeFleetHealth(data.vehicles);
        }
    } catch (error) {
        console.error('[AI Monitoring] Error:', error);
    }
}

function analyzeFleetHealth(vehicles) {
    // Analyser la détérioration (SOH < 70)
    const atRisk = vehicles.filter(v => (v.health || 100) < 70);
    const critical = vehicles.filter(v => (v.health || 100) < 50 || v.status === 'CRITIQUE');

    const atRiskPercentage = (atRisk.length / vehicles.length) * 100;
    const criticalPercentage = (critical.length / vehicles.length) * 100;

    // Détection de tendance critique (>30% des véhicules)
    if (atRiskPercentage > 30) {
        const regions = detectHighRiskRegions(vehicles);
        const message = `Détection usure prématurée${regions.length > 0 ? ` - Zone${regions.length > 1 ? 's' : ''} : ${regions.join(', ')}` : ''} - ${atRiskPercentage.toFixed(1)}% de la flotte affectée`;

        IndustrialFOTA.addSystemLog('ia', `IA : ${message} - Suggestion d'optimisation refroidissement`);

        // Afficher la bannière d'alerte
        showPreventiveMaintenanceAlert(atRiskPercentage, atRisk.length, vehicles.length, regions);
    }

    // Log périodique
    if (atRiskPercentage > 10) {
        IndustrialFOTA.addSystemLog('warning', `IA : ${atRisk.length} véhicule(s) en état de détérioration (${atRiskPercentage.toFixed(1)}%)`);
    }
}

function detectHighRiskRegions(vehicles) {
    const regionStats = {};

    vehicles.filter(v => (v.health || 100) < 70).forEach(v => {
        const region = v.region || v.location || 'Inconnue';
        regionStats[region] = (regionStats[region] || 0) + 1;
    });

    // Retourner les régions avec le plus de véhicules à risque
    return Object.entries(regionStats)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([region]) => region);
}

function showPreventiveMaintenanceAlert(percentage, atRiskCount, totalCount, regions) {
    const banner = document.getElementById('aiAlertBanner');
    const title = document.getElementById('aiAlertTitle');
    const message = document.getElementById('aiAlertMessage');

    if (banner && title && message) {
        title.textContent = 'Maintenance Préventive suggérée';
        message.textContent = `${percentage.toFixed(1)}% de la flotte (${atRiskCount}/${totalCount} véhicules) présente une détérioration prématurée.${regions.length > 0 ? ` Zones concernées : ${regions.join(', ')}.` : ''} Recommandation : Lancement d'une campagne d'optimisation refroidissement.`;
        banner.style.display = 'block';

        // Stocker les données pour le lancement de campagne
        banner.dataset.atRiskCount = atRiskCount;
        banner.dataset.totalCount = totalCount;
    }
}

async function launchGlobalCampaign() {
    const banner = document.getElementById('aiAlertBanner');
    const atRiskCount = banner ? parseInt(banner.dataset.atRiskCount) : 0;

    IndustrialFOTA.addSystemLog('success', `Campagne globale de maintenance préventive lancée - ${atRiskCount} véhicule(s) ciblé(s)`);

    // Créer et déployer une mise à jour automatique
    const update = {
        name: 'Optimisation Refroidissement - Maintenance Préventive',
        description: 'Mise à jour préventive pour optimiser le système de refroidissement et prévenir la détérioration prématurée',
        version: `1.${Date.now()}.0`,
        size: 45,
        priority: 'high',
        type: 'optional', // Optionnelle pour ne pas bloquer
        firmwareUrl: 'https://firmware.kemet.com/preventive/cooling-optimization.bin',
        conditions: {
            minBattery: 30,
            minNetworkCoverage: 50,
            requiresStopped: true
        }
    };

    await createPreventiveUpdate(update);

    // Masquer la bannière
    if (banner) {
        banner.style.display = 'none';
    }

    showNotification('Campagne globale lancée', 'success');
}

async function createPreventiveUpdate(updateData) {
    try {
        const response = await fetch(`${CONFIG.API_URL}/fota/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updateData)
        });

        const data = await response.json();
        if (data.success) {
            // Publier via le système industriel
            IndustrialFOTA.publishUpdate({
                ...updateData,
                id: data.update.updateId
            });

            loadUpdates();
        }
    } catch (error) {
        console.error('[Preventive Update] Error:', error);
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

// === Socket ===
function initSocket() {
    socket = io(CONFIG.WS_URL);

    socket.on('vehicle-created', () => loadVehicles());
    socket.on('vehicle-status-update', (data) => updateVehicleInList(data));
    socket.on('fota-update', (data) => {
        showNotification(`Update ${data.status} for ${data.vin}`, 'info');
        loadUpdates();
    });
}

// === Navigation ===
function showSection(section) {
    document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
    document.getElementById(`${section}-section`).style.display = 'block';

    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.section === section);
    });

    const titles = {
        fleet: 'Fleet Overview',
        updates: 'FOTA Updates',
        catalog: 'Feature Catalog',
        ai: 'AI Predictive Analytics'
    };

    document.getElementById('sectionTitle').textContent = titles[section] || 'Dashboard';
}

// === Vehicles ===
async function loadVehicles() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/vehicles/all`);
        const data = await response.json();
        if (data.success) {
            vehicles = data.vehicles;
            renderVehicles(vehicles);
            updateStats();
        }
    } catch (error) {
        console.error('[API] Load vehicles error:', error);
    }
}

function renderVehicles(list) {
    const grid = document.getElementById('fleet-grid');

    if (list.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <p>No vehicles in fleet. Add your first vehicle to get started.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = list.map(v => {
        const imageMap = {
            'EZO': 'assets/images/GEZO1.png',
            'RED': 'assets/images/GRED.png',
            'SIL': 'assets/images/GSILVER.png'
        };

        const statusClass = v.status?.toLowerCase() || 'optimal';

        return `
            <div class="vehicle-card" onclick="viewVehicle('${v.vin}')">
                <div class="vehicle-card-header">
                    <img src="${imageMap[v.type] || 'assets/images/GEZO1.png'}" class="vehicle-card-img" alt="Vehicle">
                    <span class="vehicle-card-status ${statusClass}">${v.status || 'OPTIMAL'}</span>
                </div>
                <div class="vehicle-card-body">
                    <div class="vehicle-card-vin">${v.vin}</div>
                    <div class="vehicle-card-metrics">
                        <div class="metric">
                            <div class="metric-row">
                                <span class="metric-label">SOH</span>
                                <span class="metric-value">${v.health}%</span>
                            </div>
                            <div class="metric-bar">
                                <div class="metric-fill" style="width: ${v.health}%"></div>
                            </div>
                        </div>
                        <div class="metric">
                            <div class="metric-row">
                                <span class="metric-label">Battery</span>
                                <span class="metric-value">${v.battery}%</span>
                            </div>
                            <div class="metric-bar">
                                <div class="metric-fill battery" style="width: ${v.battery}%"></div>
                            </div>
                        </div>
                    </div>
                    <div class="vehicle-card-actions">
                        <button class="btn-secondary" onclick="event.stopPropagation(); viewVehicle('${v.vin}')">Details</button>
                        <button class="btn-primary" onclick="event.stopPropagation(); deployUpdate('${v.vin}')">Update</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function updateVehicleInList(data) {
    const vehicle = vehicles.find(v => v.vin === data.vin);
    if (vehicle) {
        Object.assign(vehicle, data);
        renderVehicles(vehicles);
        updateStats();
    }
}

function updateStats() {
    document.getElementById('totalVehicles').textContent = vehicles.length;
    document.getElementById('onlineVehicles').textContent = vehicles.filter(v => v.isOnline).length;

    if (vehicles.length > 0) {
        const avgHealth = Math.round(vehicles.reduce((sum, v) => sum + v.health, 0) / vehicles.length);
        document.getElementById('avgHealth').textContent = `${avgHealth}%`;
    }

    document.getElementById('pendingUpdates').textContent = updates.filter(u => u.status === 'active').length;
}

async function createVehicle() {
    const vinInput = document.getElementById('vinInput');
    const vin = vinInput.value.trim() || generateVIN();

    try {
        const response = await fetch(`${CONFIG.API_URL}/vehicles/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ vin })
        });

        const data = await response.json();
        if (data.success) {
            showNotification('Vehicle created successfully', 'success');
            vinInput.value = '';
            loadVehicles();
        } else {
            showNotification(data.error || 'Error creating vehicle', 'error');
        }
    } catch (error) {
        showNotification('Connection error', 'error');
    }
}

function generateVIN() {
    const types = ['EZO', 'RED', 'SIL'];
    const type = types[Math.floor(Math.random() * types.length)];
    const year = new Date().getFullYear();
    const number = Math.floor(1000 + Math.random() * 9000);
    return `KEMET-${type}-${year}-${number}`;
}

function searchVehicle() {
    const term = document.getElementById('searchVin').value.toLowerCase();
    const filtered = vehicles.filter(v => v.vin.toLowerCase().includes(term));
    renderVehicles(filtered);
}

function sortFleet() {
    const criteria = document.getElementById('sortSelect').value;
    if (criteria === 'none') {
        renderVehicles(vehicles);
        return;
    }

    const sorted = [...vehicles].sort((a, b) => {
        if (criteria === 'health') return b.health - a.health;
        if (criteria === 'battery') return b.battery - a.battery;
        return 0;
    });

    renderVehicles(sorted);
}

async function viewVehicle(vin) {
    try {
        const response = await fetch(`${CONFIG.API_URL}/vehicles/${vin}`);
        const data = await response.json();
        if (data.success) {
            showVehicleModal(data.vehicle);
        }
    } catch (error) {
        showNotification('Error loading vehicle', 'error');
    }
}

function showVehicleModal(vehicle) {
    const modal = document.getElementById('vehicleModal');
    const details = document.getElementById('vehicleDetails');

    details.innerHTML = `
        <h2 style="color: var(--accent-bright); margin-bottom: var(--space-lg);">${vehicle.vin}</h2>
        <div class="vehicle-detail-grid">
            <div class="vehicle-detail-item">
                <span class="vehicle-detail-label">Type</span>
                <span class="vehicle-detail-value">${vehicle.type}</span>
            </div>
            <div class="vehicle-detail-item">
                <span class="vehicle-detail-label">Status</span>
                <span class="vehicle-detail-value">${vehicle.status}</span>
            </div>
            <div class="vehicle-detail-item">
                <span class="vehicle-detail-label">SOH</span>
                <span class="vehicle-detail-value">${vehicle.health}%</span>
            </div>
            <div class="vehicle-detail-item">
                <span class="vehicle-detail-label">Battery</span>
                <span class="vehicle-detail-value">${vehicle.battery}%</span>
            </div>
            <div class="vehicle-detail-item">
                <span class="vehicle-detail-label">Lifetime</span>
                <span class="vehicle-detail-value">${vehicle.lifetime?.toFixed(1) || 100}%</span>
            </div>
            <div class="vehicle-detail-item">
                <span class="vehicle-detail-label">Network</span>
                <span class="vehicle-detail-value">${vehicle.networkCoverage}%</span>
            </div>
            <div class="vehicle-detail-item">
                <span class="vehicle-detail-label">Online</span>
                <span class="vehicle-detail-value">${vehicle.isOnline ? 'Yes' : 'No'}</span>
            </div>
            <div class="vehicle-detail-item">
                <span class="vehicle-detail-label">Firmware</span>
                <span class="vehicle-detail-value">${vehicle.currentFirmware}</span>
            </div>
            <div class="vehicle-detail-item">
                <span class="vehicle-detail-label">Total KM</span>
                <span class="vehicle-detail-value">${vehicle.totalKm} km</span>
            </div>
            <div class="vehicle-detail-item">
                <span class="vehicle-detail-label">Features</span>
                <span class="vehicle-detail-value">${vehicle.features?.length || 0} active</span>
            </div>
        </div>
    `;

    buildLifetimeChart(vehicle);
    modal.style.display = 'flex';
}

function buildLifetimeChart(vehicle) {
    const canvas = document.getElementById('lifetimeChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const nowLife = vehicle.lifetime || 100;

    const years = [0, 1, 2, 3, 4, 5];
    const projected = years.map(y => {
        const rate = (100 - nowLife) / 5;
        return Math.max(0, nowLife - (y * rate));
    });

    if (window._lifetimeChart) {
        window._lifetimeChart.destroy();
    }

    window._lifetimeChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: years.map(y => `+${y}y`),
            datasets: [{
                label: 'Predicted Lifetime (%)',
                data: projected,
                borderColor: '#00897b',
                backgroundColor: 'rgba(0, 77, 64, 0.2)',
                tension: 0.4,
                fill: true,
                pointRadius: 4,
                pointBackgroundColor: '#004d40',
                pointBorderColor: '#00897b',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#ffffff',
                        font: { family: 'Inter', size: 11 }
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: '#999', font: { family: 'Inter', size: 10 } },
                    grid: { display: false }
                },
                y: {
                    ticks: { color: '#999', font: { family: 'Inter', size: 10 } },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    suggestedMin: 0,
                    suggestedMax: 100
                }
            }
        }
    });
}

function closeModal() {
    document.getElementById('vehicleModal').style.display = 'none';
}

// === Update All ===
async function triggerUpdateAll() {
    if (!vehicles.length) {
        showNotification('No vehicles in fleet', 'error');
        return;
    }

    const bar = document.getElementById('globalUpdateBar');
    const progress = document.getElementById('globalUpdateProgress');
    const label = document.getElementById('globalUpdateLabel');

    bar.style.display = 'block';
    progress.style.width = '0%';

    const step = 100 / vehicles.length;

    for (let i = 0; i < vehicles.length; i++) {
        const vehicle = vehicles[i];
        const value = Math.min(100, (i + 1) * step);
        progress.style.width = `${value}%`;
        label.textContent = `Cascade update... ${Math.round(value)}% (${vehicle.vin})`;
        await new Promise(resolve => setTimeout(resolve, 400));
    }

    label.textContent = 'All updates deployed successfully';
    showNotification(`Update All complete - ${vehicles.length} vehicle(s)`, 'success');

    setTimeout(() => {
        bar.style.display = 'none';
        progress.style.width = '0%';
    }, 3000);
}

async function triggerSmartOrchestrator() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/ai/smart-update-orchestrator`, { method: 'POST' });
        const data = await response.json();

        if (data.ok) {
            showNotification(`Smart Orchestrator: ${data.count} vehicle(s) processed`, 'success');
        } else {
            showNotification(`Smart Orchestrator: ${data.reason || 'No action needed'}`, 'info');
        }
    } catch (error) {
        showNotification('Smart Orchestrator error', 'error');
    }
}

// === FOTA Updates ===
async function loadUpdates() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/fota/all`);
        const data = await response.json();
        if (data.success) {
            updates = data.updates;
            renderUpdates(updates);
            updateStats();
        }
    } catch (error) {
        console.error('[API] Load updates error:', error);
    }
}

function renderUpdates(list) {
    const container = document.getElementById('updates-list');

    if (list.length === 0) {
        container.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: var(--space-lg);">No updates created yet</p>';
        return;
    }

    const priorityColors = {
        low: '#2196f3',
        medium: '#ffc107',
        high: '#ff9800',
        critical: '#f44336'
    };

    container.innerHTML = list.map(update => {
        const updateType = update.type || 'optional';
        const isMandatory = updateType === 'mandatory';

        return `
        <div class="update-item ${isMandatory ? 'mandatory-update' : ''}">
            <div class="update-info">
                <div class="update-name">
                    ${update.name}
                    <span class="update-type-badge ${updateType}">${isMandatory ? 'Obligatoire' : 'Optionnelle'}</span>
                </div>
                <div class="update-desc">${update.description}</div>
                <div class="update-meta">
                    <span>Version: <span class="update-version">v${update.version}</span></span>
                    <span>Size: ${update.size} MB</span>
                    <span style="color: ${priorityColors[update.priority]}">${update.priority.toUpperCase()}</span>
                    <span>Targets: ${update.targetVehicles?.length || 0}</span>
                </div>
            </div>
            <div class="update-actions">
                <button class="btn-secondary" onclick="selectVehiclesForUpdate('${update.updateId}')">Select Vehicles</button>
                <button class="btn-primary" onclick="viewUpdateStatus('${update.updateId}')">Status</button>
            </div>
        </div>
    `;
    }).join('');
}

async function createUpdate(event) {
    event.preventDefault();

    const updateType = document.getElementById('updateType').value; // 'optional' ou 'mandatory'

    const updateData = {
        name: document.getElementById('updateName').value,
        description: document.getElementById('updateDescription').value,
        version: document.getElementById('updateVersion').value,
        firmwareUrl: document.getElementById('updateUrl').value,
        size: parseInt(document.getElementById('updateSize').value),
        priority: document.getElementById('updatePriority').value,
        type: updateType, // Nouveau champ
        conditions: {
            minBattery: parseInt(document.getElementById('minBattery').value),
            minNetworkCoverage: parseInt(document.getElementById('minNetwork').value),
            requiresCharging: document.getElementById('requiresCharging').checked,
            requiresNightCharging: document.getElementById('requiresNightCharging').checked,
            requiresStopped: document.getElementById('requiresStopped').checked
        }
    };

    try {
        const response = await fetch(`${CONFIG.API_URL}/fota/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updateData)
        });

        const data = await response.json();
        if (data.success) {
            // Publier via le système industriel
            const publishedUpdate = IndustrialFOTA.publishUpdate({
                ...updateData,
                id: data.update.updateId
            });

            // Log système
            const logMessage = updateType === 'mandatory'
                ? `Mise à jour OBLIGATOIRE créée : ${updateData.name} v${updateData.version} - Déploiement forcé activé`
                : `Mise à jour optionnelle créée : ${updateData.name} v${updateData.version}`;

            IndustrialFOTA.addSystemLog(
                updateType === 'mandatory' ? 'warning' : 'success',
                logMessage
            );

            showNotification(
                updateType === 'mandatory'
                    ? 'Mise à jour OBLIGATOIRE créée - Déploiement forcé activé'
                    : 'Update package created',
                updateType === 'mandatory' ? 'warning' : 'success'
            );

            document.getElementById('updateForm').reset();
            loadUpdates();
        } else {
            showNotification(data.error || 'Error', 'error');
        }
    } catch (error) {
        showNotification('Connection error', 'error');
        IndustrialFOTA.addSystemLog('error', `Erreur création mise à jour : ${error.message}`);
    }
}

async function deployUpdate(vin) {
    if (updates.length === 0) {
        showNotification('No updates available. Create one first.', 'error');
        return;
    }

    const updateId = prompt('Enter Update ID:');
    if (!updateId) return;

    try {
        const response = await fetch(`${CONFIG.API_URL}/fota/deploy/${updateId}/${vin}`, { method: 'POST' });
        const data = await response.json();

        if (data.success) {
            showNotification(`Update sent to ${vin}`, 'success');
            loadUpdates();
        } else {
            showNotification(data.error || 'Error', 'error');
        }
    } catch (error) {
        showNotification('Connection error', 'error');
    }
}

function selectVehiclesForUpdate(updateId) {
    selectedUpdateId = updateId;
    selectedVehicles = [];

    const list = document.getElementById('vehicleSelectionList');
    list.innerHTML = vehicles.map(v => `
        <div class="selection-item" onclick="toggleVehicleSelection('${v.vin}', this)">
            <input type="checkbox" id="select-${v.vin}">
            <div>
                <strong>${v.vin}</strong>
                <div style="font-size: 0.75rem; color: var(--text-muted);">
                    SOH: ${v.health}% | Battery: ${v.battery}% | ${v.isOnline ? 'Online' : 'Offline'}
                </div>
            </div>
        </div>
    `).join('');

    document.getElementById('selectVehicleModal').style.display = 'flex';
}

function toggleVehicleSelection(vin, element) {
    const checkbox = element.querySelector('input[type="checkbox"]');
    checkbox.checked = !checkbox.checked;
    element.classList.toggle('selected', checkbox.checked);

    if (checkbox.checked) {
        selectedVehicles.push(vin);
    } else {
        selectedVehicles = selectedVehicles.filter(v => v !== vin);
    }
}

async function confirmDeployUpdate() {
    if (selectedVehicles.length === 0) {
        showNotification('Select at least one vehicle', 'error');
        return;
    }

    for (const vin of selectedVehicles) {
        try {
            await fetch(`${CONFIG.API_URL}/fota/deploy/${selectedUpdateId}/${vin}`, { method: 'POST' });
        } catch (error) {
            console.error(`Deploy error for ${vin}:`, error);
        }
    }

    showNotification(`Update deployed to ${selectedVehicles.length} vehicle(s)`, 'success');
    closeSelectVehicleModal();
    loadUpdates();
}

function closeSelectVehicleModal() {
    document.getElementById('selectVehicleModal').style.display = 'none';
}

function viewUpdateStatus(updateId) {
    showNotification('Status view coming soon', 'info');
}

// === Predefined Updates ===
const predefinedUpdates = [
    {
        name: 'Critical Security Patch',
        description: 'Essential security fixes for fleet protection',
        version: '1.1.0',
        size: 45,
        priority: 'critical',
        conditions: { minBattery: 30, minNetworkCoverage: 60, requiresStopped: true }
    },
    {
        name: 'Performance Optimization',
        description: 'System performance improvements',
        version: '1.2.0',
        size: 32,
        priority: 'high',
        conditions: { minBattery: 20, minNetworkCoverage: 50, requiresStopped: true }
    },
    {
        name: 'Maintenance Update',
        description: 'Preventive maintenance and bug fixes',
        version: '1.0.1',
        size: 28,
        priority: 'medium',
        conditions: { minBattery: 20, minNetworkCoverage: 50, requiresStopped: true }
    },
    {
        name: 'Battery Optimization',
        description: 'Improved battery management algorithms',
        version: '1.3.0',
        size: 15,
        priority: 'high',
        conditions: { minBattery: 50, minNetworkCoverage: 40, requiresStopped: true, requiresCharging: true }
    }
];

function loadPredefinedUpdates() {
    const container = document.getElementById('predefined-updates');
    if (!container) return;

    container.innerHTML = predefinedUpdates.map((update, index) => `
        <div class="template-item">
            <div class="template-header">
                <span class="template-name">${update.name}</span>
                <span class="template-priority ${update.priority}">${update.priority}</span>
            </div>
            <div class="template-desc">${update.description}</div>
            <div class="template-meta">
                <span>v${update.version}</span>
                <span>${update.size} MB</span>
            </div>
            <button class="btn-secondary" onclick="usePredefinedUpdate(${index})">Use Template</button>
        </div>
    `).join('');
}

function usePredefinedUpdate(index) {
    const update = predefinedUpdates[index];
    document.getElementById('updateName').value = update.name;
    document.getElementById('updateDescription').value = update.description;
    document.getElementById('updateVersion').value = update.version;
    document.getElementById('updateSize').value = update.size;
    document.getElementById('updatePriority').value = update.priority;
    document.getElementById('updateUrl').value = `https://firmware.kemet.com/v${update.version}/firmware.bin`;
    document.getElementById('minBattery').value = update.conditions.minBattery || 20;
    document.getElementById('minNetwork').value = update.conditions.minNetworkCoverage || 50;
    document.getElementById('requiresCharging').checked = update.conditions.requiresCharging || false;
    document.getElementById('requiresNightCharging').checked = update.conditions.requiresNightCharging || false;
    document.getElementById('requiresStopped').checked = update.conditions.requiresStopped !== false;

    showNotification('Template loaded', 'success');
}

// === Features Catalog (CFA Prices) ===
const defaultFeatures = [
    { id: 'feat-001', name: 'Advanced Navigation', description: 'Real-time maps with smart routing', version: '1.0.0', pricingType: 'one-time', price: 196750 },
    { id: 'feat-002', name: 'Autonomous Assist', description: 'AI-powered driving assistance with obstacle detection', version: '2.1.0', pricingType: 'monthly', price: 32750 },
    { id: 'feat-003', name: 'Energy Optimizer Pro', description: 'Advanced consumption analysis and auto-optimization', version: '1.5.0', pricingType: 'yearly', price: 131000 },
    { id: 'feat-004', name: 'Premium Security', description: 'Advanced security system with real-time alerts', version: '1.2.0', pricingType: 'one-time', price: 98350 },
    { id: 'feat-005', name: '5G Connectivity', description: 'Ultra-fast 5G network access', version: '1.0.0', pricingType: 'monthly', price: 19650 }
];

function loadFeatures() {
    const saved = localStorage.getItem('featuresCatalog');
    features = saved ? JSON.parse(saved) : defaultFeatures;
    renderFeatures();
}

function saveFeatures() {
    localStorage.setItem('featuresCatalog', JSON.stringify(features));
}

function renderFeatures() {
    const container = document.getElementById('features-catalog');
    if (!container) return;

    const pricingLabels = {
        'one-time': 'One-time',
        'monthly': 'Monthly',
        'yearly': 'Annual'
    };

    container.innerHTML = features.map(f => `
        <div class="feature-card">
            <div class="feature-header">
                <div>
                    <div class="feature-name">${f.name}</div>
                    <div class="feature-version">v${f.version}</div>
                </div>
                <div class="feature-price">
                    <div class="feature-price-value">${f.price.toLocaleString('fr-FR')} CFA</div>
                    ${f.pricingType !== 'one-time' ? `<div class="feature-price-period">per ${f.pricingType === 'monthly' ? 'month' : 'year'}</div>` : ''}
                </div>
            </div>
            <span class="feature-pricing-badge ${f.pricingType}">${pricingLabels[f.pricingType]}</span>
            <div class="feature-desc">${f.description}</div>
            <div class="feature-actions">
                <button class="btn-secondary" onclick="editFeature('${f.id}')">Edit</button>
                <button class="btn-danger" onclick="deleteFeature('${f.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

function showAddFeatureModal() {
    document.getElementById('featureModal').style.display = 'flex';
    document.getElementById('featureForm').reset();
    document.getElementById('featureForm').onsubmit = addFeature;
}

function closeFeatureModal() {
    document.getElementById('featureModal').style.display = 'none';
}

function addFeature(event) {
    event.preventDefault();

    const feature = {
        id: 'feat-' + Date.now(),
        name: document.getElementById('featureName').value,
        description: document.getElementById('featureDescription').value,
        version: document.getElementById('featureVersion').value,
        pricingType: document.getElementById('featurePricingType').value,
        price: parseFloat(document.getElementById('featurePrice').value)
    };

    features.push(feature);
    saveFeatures();
    renderFeatures();
    closeFeatureModal();
    showNotification('Feature added', 'success');
}

function editFeature(id) {
    const feature = features.find(f => f.id === id);
    if (!feature) return;

    document.getElementById('featureName').value = feature.name;
    document.getElementById('featureDescription').value = feature.description;
    document.getElementById('featureVersion').value = feature.version;
    document.getElementById('featurePricingType').value = feature.pricingType;
    document.getElementById('featurePrice').value = feature.price;

    document.getElementById('featureForm').onsubmit = (e) => {
        e.preventDefault();
        Object.assign(feature, {
            name: document.getElementById('featureName').value,
            description: document.getElementById('featureDescription').value,
            version: document.getElementById('featureVersion').value,
            pricingType: document.getElementById('featurePricingType').value,
            price: parseFloat(document.getElementById('featurePrice').value)
        });
        saveFeatures();
        renderFeatures();
        closeFeatureModal();
        showNotification('Feature updated', 'success');
    };

    document.getElementById('featureModal').style.display = 'flex';
}

function deleteFeature(id) {
    if (confirm('Delete this feature?')) {
        features = features.filter(f => f.id !== id);
        saveFeatures();
        renderFeatures();
        showNotification('Feature deleted', 'success');
    }
}

// === AI Section ===
async function getFleetPredictions() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/ai/predict/fleet`, { method: 'POST' });
        const data = await response.json();
        if (data.success) {
            displayFleetPredictions(data.predictions);
        }
    } catch (error) {
        showNotification('Error fetching predictions', 'error');
    }
}

function displayFleetPredictions(predictions) {
    const container = document.getElementById('ai-results');
    container.innerHTML = `
        <div class="ai-card">
            <h3>Fleet Analytics</h3>
            <div class="ai-stat-row">
                <span class="ai-stat-label">Total Vehicles</span>
                <span class="ai-stat-value">${predictions.total}</span>
            </div>
            <div class="ai-stat-row">
                <span class="ai-stat-label">Average SOH</span>
                <span class="ai-stat-value">${predictions.averageHealth}%</span>
            </div>
            <div class="ai-stat-row">
                <span class="ai-stat-label">Average Battery</span>
                <span class="ai-stat-value">${predictions.averageBattery}%</span>
            </div>
        </div>
        <div class="ai-card">
            <h3>AI Recommendations</h3>
            ${predictions.updateRecommendations?.map(rec => `
                <div class="ai-recommendation">
                    <h4>${rec.type}</h4>
                    <p>${rec.description}</p>
                    <div class="ai-recommendation-meta">
                        <span>Action: ${rec.suggestedAction}</span>
                        <span>Affected: ${rec.affectedVehicles} vehicles</span>
                    </div>
                </div>
            `).join('') || '<p style="color: var(--text-muted);">No recommendations at this time</p>'}
        </div>
    `;
}

async function getAISuggestions() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/ai/suggestions`);
        const data = await response.json();
        if (data.success) {
            displayAISuggestions(data.suggestions);
        }
    } catch (error) {
        showNotification('Error fetching suggestions', 'error');
    }
}

function displayAISuggestions(suggestions) {
    const container = document.getElementById('ai-results');
    container.innerHTML = `
        <div class="ai-card">
            <h3>AI Strategic Suggestions</h3>
            ${suggestions.suggestions?.map(sug => `
                <div class="ai-recommendation">
                    <h4>${sug.title}</h4>
                    <p>${sug.description}</p>
                    <div class="ai-recommendation-meta">
                        <span style="color: ${sug.priority === 'critical' ? '#f44336' : sug.priority === 'high' ? '#ff9800' : '#2196f3'}">
                            Priority: ${sug.priority.toUpperCase()}
                        </span>
                        <span>Impact: ${sug.estimatedImpact}</span>
                    </div>
                    <div style="margin-top: var(--space-sm);">
                        <strong style="font-size: 0.8rem; color: var(--accent-bright);">Recommended Features:</strong>
                        <ul style="margin-top: var(--space-xs); padding-left: var(--space-lg); font-size: 0.8rem; color: var(--text-secondary);">
                            ${sug.recommendedFeatures?.map(f => `<li>${f}</li>`).join('') || ''}
                        </ul>
                    </div>
                </div>
            `).join('') || '<p style="color: var(--text-muted);">No suggestions available</p>'}
        </div>
    `;
}

async function getFleetArchitectInsights() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/ai/fleet-architect`, { method: 'POST' });
        const data = await response.json();
        if (data.ok) {
            displayFleetArchitectInsights(data.insights);
        } else {
            showNotification(data.reason || 'No strategic opportunities detected', 'info');
        }
    } catch (error) {
        showNotification('Fleet Architect error', 'error');
    }
}

function displayFleetArchitectInsights(insights) {
    const container = document.getElementById('ai-results');
    const opportunities = insights.strategicOpportunities || [];

    container.innerHTML = `
        <div class="ai-card">
            <h3>Fleet Architect - Strategic Analysis</h3>
            <div class="ai-stat-row">
                <span class="ai-stat-label">Fleet Analyzed</span>
                <span class="ai-stat-value">${insights.totalVehicles}</span>
            </div>
            ${insights.highHeatZones?.length ? `
                <div style="margin-top: var(--space-lg);">
                    <h4 style="color: var(--accent-bright); font-size: 0.9rem; margin-bottom: var(--space-md);">High Heat Zones</h4>
                    ${insights.highHeatZones.map(zone => `
                        <div class="ai-recommendation">
                            <p><strong>${zone.ratio}%</strong> of fleet operates in demanding thermal environments</p>
                            <span style="font-size: 0.75rem; color: var(--text-muted);">Regions: ${zone.regions?.map(r => r.name).join(', ')}</span>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
            ${opportunities.length ? `
                <div style="margin-top: var(--space-lg);">
                    <h4 style="color: var(--accent-bright); font-size: 0.9rem; margin-bottom: var(--space-md);">Evolution Programs</h4>
                    ${opportunities.map(o => `
                        <div class="ai-recommendation">
                            <h4>${o.title}</h4>
                            <p>${o.narrative}</p>
                            <span style="font-size: 0.75rem; color: var(--text-muted);">Recommendation: ${o.recommendation}</span>
                        </div>
                    `).join('')}
                </div>
            ` : '<p style="color: var(--text-muted); margin-top: var(--space-lg);">No structural stress detected. Fleet is in stable state.</p>'}
        </div>
    `;
}

// === Notifications ===
function showNotification(message, type = 'info') {
    const colors = {
        success: { bg: 'rgba(0, 137, 123, 0.15)', border: '#00897b', text: '#00897b' },
        error: { bg: 'rgba(244, 67, 54, 0.15)', border: '#f44336', text: '#f44336' },
        info: { bg: 'rgba(0, 77, 64, 0.15)', border: '#004d40', text: '#00897b' },
        warning: { bg: 'rgba(255, 193, 7, 0.15)', border: '#ffc107', text: '#ffc107' }
    };

    const color = colors[type] || colors.info;

    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 14px 20px;
        background: ${color.bg};
        backdrop-filter: blur(20px);
        border: 1px solid ${color.border};
        border-radius: 10px;
        color: ${color.text};
        font-size: 0.9rem;
        font-weight: 500;
        z-index: 10000;
        max-width: 350px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.3s';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// === Modal Close on Outside Click ===
window.onclick = function (event) {
    const modals = ['vehicleModal', 'featureModal', 'selectVehicleModal'];
    modals.forEach(id => {
        const modal = document.getElementById(id);
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
};

// === Animation Keyframes ===
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);
