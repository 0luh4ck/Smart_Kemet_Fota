let fleet = [];
let isSimulating = false;
let activeVehicle = null;

// --- GESTION DES ONGLETS ---
function switchTab(tab) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.getElementById(tab + '-tab').classList.add('active');
}

// --- LOGIQUE ADMIN ---
function createNewVehicle() {
    const vin = document.getElementById('vin-input').value || "VF3-" + Math.floor(1000 + Math.random() * 9000);
    const vehicle = {
        vin: vin,
        battery: 75,
        health: 100,
        status: 'Online',
        lastUpdate: new Date().toLocaleTimeString(),
        drivingStyle: Math.random() // IA: 0.1 (cool) à 0.9 (sportif)
    };
    fleet.push(vehicle);
    updateFleetUI();
    analyzeFleetDensity();
}

function updateFleetUI() {
    const grid = document.getElementById('fleet-grid');
    grid.innerHTML = "";
    document.getElementById('online-count').innerText = fleet.length;

    fleet.forEach(v => {
        const card = document.createElement('div');
        card.className = 'glass';
        card.style.margin = "10px 0";
        card.innerHTML = `
            <h4>${v.vin}</h4>
            <p>SOH: ${v.health.toFixed(1)}% | Batterie: ${v.battery}%</p>
            <button class="btn-action" onclick="selectForCockpit('${v.vin}')">Pilotage</button>
        `;
        grid.appendChild(card);
    });
}

// --- LOGIQUE IA PRÉDICTIVE ---
function analyzeFleetDensity() {
    const aiBox = document.getElementById('ai-recommendations');
    if (fleet.length > 3) {
        aiBox.innerHTML = `<p style="color:var(--neon)">💡 IA : Densité élevée détectée. Suggestion : Déployer 'Eco-Thermal v2' pour optimiser la flotte.</p>`;
    }
}

// --- LOGIQUE COCKPIT ---
function selectForCockpit(vin) {
    activeVehicle = fleet.find(v => v.vin === vin);
    document.getElementById('vehicle-vin-display').innerText = "VÉHICULE : " + vin;
    switchTab('cockpit');
    updateCockpitUI();
}

function toggleSimulation() {
    isSimulating = !isSimulating;
    if (isSimulating) driveSimulation();
}

function driveSimulation() {
    if (!isSimulating || !activeVehicle) return;
    
    // Variation de vitesse
    let speed = Math.floor(Math.random() * 130);
    document.getElementById('speed-val').innerText = speed;

    // Usure IA
    activeVehicle.battery -= 0.5;
    activeVehicle.health -= (activeVehicle.drivingStyle * 0.1);
    
    updateCockpitUI();
    
    // IA Suggestion Achat
    if (activeVehicle.drivingStyle > 0.7 && Math.random() > 0.95) {
        notifyCockpit("IA KEMET : Style de conduite détecté. Option 'Sport Suspension' disponible pour 75.000 FCFA.");
    }

    setTimeout(driveSimulation, 1000);
}

function updateCockpitUI() {
    document.getElementById('battery-fill').style.width = activeVehicle.battery + "%";
    document.getElementById('battery-percent').innerText = Math.floor(activeVehicle.battery) + "%";
}

function notifyCockpit(msg) {
    const box = document.getElementById('cockpit-notifications');
    box.innerHTML = `<div class="glass" style="border-left:5px solid var(--neon)">${msg}</div>`;
}

// --- SCRIPT DE TEST AUTOMATIQUE ---
function lancerDemoKemet() {
    console.log("Démarrage du test Kemet OS...");

    // 1. Création automatique de 3 véhicules avec des styles différents
    const vins = ["KMT-77-BLACK", "KMT-22-GREEN", "KMT-99-WHITE"];
    vins.forEach((vin, index) => {
        const vehicle = {
            vin: vin,
            battery: 85 - (index * 10),
            health: 100,
            status: 'En ligne',
            lastUpdate: "v1.0.0",
            drivingStyle: 0.3 + (index * 0.3), // 0.3 (calme), 0.6 (moyen), 0.9 (sportif)
            isCharging: false
        };
        fleet.push(vehicle);
    });

    updateFleetUI();
    console.log("Flotte générée avec succès.");

    // 2. Sélection du véhicule "Sportif" pour le cockpit
    selectForCockpit("KMT-99-WHITE");

    // 3. Simulation d'un événement FOTA critique (Notification Admin)
    setTimeout(() => {
        const aiBox = document.getElementById('ai-recommendations');
        aiBox.innerHTML = `
            <div style="border-left: 4px solid #00e676; padding: 10px; background: rgba(0,230,118,0.1)">
                <strong style="color:#00e676">ANALYSE FLOTTE :</strong> 
                Température batterie élevée détectée sur 33% de la flotte. 
                <br><strong>Action :</strong> Déployer MAJ "Cooling-Optim v2" ? 
                <button class="btn-action" style="margin-top:5px">Valider FOTA</button>
            </div>
        `;
    }, 3000);

    // 4. Lancement de la simulation de conduite
    toggleSimulation();
}

// Lancement automatique au chargement pour le test
window.onload = lancerDemoKemet;