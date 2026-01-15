// Fonction pour extraire le type de véhicule depuis le VIN
function getVehicleTypeFromVIN(vin) {
    if (vin.includes('EZO')) return 'EZO';
    if (vin.includes('RED')) return 'RED';
    if (vin.includes('SIL')) return 'SIL';
    return 'EZO'; // Type par défaut
}

// Fonction pour obtenir l'image correspondant au type
function getImageForType(type) {
    const imageMap = {
        'EZO': 'assets/images/GEZO1.png',
        'RED': 'assets/images/GRED.png',
        'SIL': 'assets/images/GSILVER.png'
    };
    return imageMap[type] || 'assets/images/GEZO1.png';
}

// Fonction pour générer un VIN formaté
function generateFormattedVIN() {
    const types = ['EZO', 'RED', 'SIL'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const year = new Date().getFullYear();
    const number = Math.floor(1000 + Math.random() * 9000);
    return `KEMET-${randomType}-${year}-${number}`;
}

// Fonction pour obtenir le statut basé sur la santé
function getStatusBadge(health) {
    if (health >= 90) return { text: 'OPTIMAL', color: '#00ff88', glow: 'rgba(0, 255, 136, 0.4)' };
    if (health >= 70) return { text: 'STABLE', color: '#00d9ff', glow: 'rgba(0, 217, 255, 0.4)' };
    if (health >= 50) return { text: 'ATTENTION', color: '#ffd700', glow: 'rgba(255, 215, 0, 0.4)' };
    return { text: 'CRITIQUE', color: '#ff4444', glow: 'rgba(255, 68, 68, 0.4)' };
}

// Fonction pour obtenir les couleurs harmonisées du statut
function getStatusColor(statusText) {
    const colors = {
        'OPTIMAL': { bg: '#e8f5e9', text: '#004d40', border: '#004d40' },
        'STABLE': { bg: '#e0f7fa', text: '#00695c', border: '#00695c' },
        'ATTENTION': { bg: '#fff8e1', text: '#f57f17', border: '#f57f17' },
        'CRITIQUE': { bg: '#ffebee', text: '#c62828', border: '#c62828' }
    };
    return colors[statusText] || colors['OPTIMAL'];
}

// Compteur pour l'animation décalée
let vehicleCount = 0;

function addVehicle() {
    // Utiliser le VIN saisi ou générer un VIN formaté
    const inputVIN = document.getElementById('vinInput').value.trim();
    const vin = inputVIN || generateFormattedVIN();

    // Extraire le type de véhicule depuis le VIN
    const vehicleType = getVehicleTypeFromVIN(vin);

    // Sélectionner l'image correspondant au type
    const vehicleImg = getImageForType(vehicleType);

    // Générer des valeurs aléatoires réalistes pour la santé et la batterie
    const health = Math.floor(Math.random() * 30) + 70; // Entre 70 et 100
    const battery = Math.floor(Math.random() * 20) + 80; // Entre 80 et 100
    const status = getStatusBadge(health);

    const vehicle = {
        vin: vin,
        health: health,
        battery: battery,
        img: vehicleImg,
        status: status
    };

    const grid = document.getElementById('fleet-grid');
    const card = document.createElement('div');
    card.className = 'vehicle-card';

    // Animation décalée pour chaque carte
    card.style.animationDelay = `${vehicleCount * 0.1}s`;
    vehicleCount++;

    card.innerHTML = `
        <img src="${vehicle.img}" class="vehicle-img" alt="Véhicule Kemet">
        <div style="padding: 24px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 2px solid #f8f9fa;">
                <h3 style="margin: 0;">${vehicle.vin}</h3>
                <span class="status-badge" style="
                    background: ${getStatusColor(status.text).bg};
                    color: ${getStatusColor(status.text).text};
                    border: 2px solid ${getStatusColor(status.text).border};
                    padding: 6px 14px;
                    border-radius: 6px;
                    font-size: 10px;
                    font-weight: 700;
                    letter-spacing: 1px;
                    font-family: 'Orbitron', sans-serif;
                ">${status.text}</span>
            </div>
            
            <div style="margin-bottom: 18px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px; align-items: center;">
                    <span style="color: #666666; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px;">
                        <span style="color: #004d40; font-size: 16px;">●</span> Santé du système
                    </span>
                    <span style="color: #004d40; font-weight: 700; font-family: 'Orbitron', sans-serif; font-size: 15px;">${vehicle.health}%</span>
                </div>
                <div class="health-bar-container" style="background: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; height: 10px;">
                    <div class="health-fill" style="width: 0%; transition: width 1s ease ${0.5 + vehicleCount * 0.1}s;"></div>
                </div>
            </div>
            
            <div style="margin-bottom: 22px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px; align-items: center;">
                    <span style="color: #666666; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px;">
                        <span style="color: #00897b; font-size: 16px;">⚡</span> Batterie
                    </span>
                    <span style="color: #00897b; font-weight: 700; font-family: 'Orbitron', sans-serif; font-size: 15px;">${vehicle.battery}%</span>
                </div>
                <div class="battery-bar-container" style="background: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; height: 8px;">
                    <div class="battery-fill" style="
                        width: 0%;
                        height: 100%;
                        background: linear-gradient(90deg, #004d40, #00897b);
                        border-radius: 8px;
                        box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.1);
                        transition: width 1s ease ${0.7 + vehicleCount * 0.1}s;
                    "></div>
                </div>
            </div>
            
            <button class="fota-btn" onclick="manageFOTA(this, '${vehicle.vin}')">
                <span style="position: relative; z-index: 1;">⚙ GÉRER FOTA</span>
            </button>
        </div>
    `;

    grid.appendChild(card);

    // Animer les barres de progression après l'ajout
    setTimeout(() => {
        const healthBar = card.querySelector('.health-fill');
        const batteryBar = card.querySelector('.battery-fill');
        if (healthBar) healthBar.style.width = `${vehicle.health}%`;
        if (batteryBar) batteryBar.style.width = `${vehicle.battery}%`;
    }, 100);

    // Vider le champ de saisie après l'ajout
    document.getElementById('vinInput').value = '';

    // Effet de feedback visuel
    const addBtn = document.getElementById('addBtn');
    addBtn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        addBtn.style.transform = 'scale(1)';
    }, 150);
}

// Fonction pour gérer FOTA (placeholder pour future implémentation)
function manageFOTA(button, vin) {
    console.log(`Gestion FOTA pour le véhicule: ${vin}`);
    // Animation de feedback
    button.innerHTML = '<span style="position: relative; z-index: 1;">✓ CONNECTÉ</span>';
    button.style.background = '#004d40';
    button.style.borderColor = '#004d40';
    button.style.color = 'white';

    setTimeout(() => {
        button.innerHTML = '<span style="position: relative; z-index: 1;">⚙ GÉRER FOTA</span>';
        button.style.background = '';
        button.style.borderColor = '';
        button.style.color = '';
    }, 2000);
}

// Effet de particules sur le bouton principal
document.addEventListener('DOMContentLoaded', () => {
    const addBtn = document.getElementById('addBtn');

    if (addBtn) {
        addBtn.addEventListener('click', function (e) {
            // Créer un effet de ripple
            const ripple = document.createElement('span');
            ripple.style.position = 'absolute';
            ripple.style.borderRadius = '50%';
            ripple.style.background = 'rgba(255, 255, 255, 0.6)';
            ripple.style.width = '20px';
            ripple.style.height = '20px';
            ripple.style.pointerEvents = 'none';

            const rect = this.getBoundingClientRect();
            ripple.style.left = (e.clientX - rect.left - 10) + 'px';
            ripple.style.top = (e.clientY - rect.top - 10) + 'px';

            this.appendChild(ripple);

            ripple.animate([
                { transform: 'scale(0)', opacity: 1 },
                { transform: 'scale(4)', opacity: 0 }
            ], {
                duration: 600,
                easing: 'ease-out'
            });

            setTimeout(() => ripple.remove(), 600);
        });
    }

    // Permettre d'ajouter un véhicule avec la touche Entrée
    const vinInput = document.getElementById('vinInput');
    if (vinInput) {
        vinInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                addVehicle();
            }
        });
    }
});