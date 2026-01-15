const Vehicle = require('../models/Vehicle');
const Update = require('../models/Update');

/**
 * Vérifie si les conditions sont remplies pour effectuer une mise à jour
 * Utilise l'IA pour analyser les conditions
 */
async function checkUpdateConditions(vehicle, conditions) {
  const reasons = [];
  let canProceed = true;

  // Vérifier la couverture réseau
  if (vehicle.networkCoverage < (conditions.minNetworkCoverage || 50)) {
    canProceed = false;
    reasons.push(`Couverture réseau insuffisante (${vehicle.networkCoverage}% < ${conditions.minNetworkCoverage || 50}%)`);
  }

  // Vérifier le niveau de batterie
  if (vehicle.battery < (conditions.minBattery || 20)) {
    canProceed = false;
    reasons.push(`Batterie insuffisante (${vehicle.battery}% < ${conditions.minBattery || 20}%)`);
  }

  // Vérifier si le véhicule doit être à l'arrêt
  if (conditions.requiresStopped !== false && vehicle.isMoving) {
    canProceed = false;
    reasons.push('Le véhicule est en mouvement');
  }

  // Vérifier si le véhicule doit être en charge
  if (conditions.requiresCharging && !vehicle.isCharging) {
    canProceed = false;
    reasons.push('Le véhicule doit être en charge');
  }

  // Vérifier si le véhicule doit être en charge nocturne
  if (conditions.requiresNightCharging) {
    const hour = new Date().getHours();
    const isNight = hour >= 22 || hour <= 6;
    if (!vehicle.isCharging || !isNight) {
      canProceed = false;
      reasons.push('Le véhicule doit être en charge nocturne (22h-6h)');
    }
  }

  // Vérifier si le véhicule est en ligne
  if (!vehicle.isOnline) {
    canProceed = false;
    reasons.push('Le véhicule est hors ligne');
  }

  // Vérifier la santé du système
  if (vehicle.health < 50) {
    canProceed = false;
    reasons.push(`Santé du système trop faible (${vehicle.health}%)`);
  }

  return {
    canProceed,
    reasons,
    vehicleStatus: {
      networkCoverage: vehicle.networkCoverage,
      battery: vehicle.battery,
      isMoving: vehicle.isMoving,
      isCharging: vehicle.isCharging,
      isOnline: vehicle.isOnline,
      health: vehicle.health
    }
  };
}

/**
 * Envoie une mise à jour à un véhicule via WebSocket
 */
async function sendUpdateToVehicle(vehicle, update, io) {
  if (!io) {
    throw new Error('WebSocket non disponible');
  }

  if (!vehicle.socketId) {
    throw new Error('Véhicule non connecté');
  }

  // Envoyer la commande de mise à jour au véhicule
  io.to(vehicle.socketId).emit('fota-command', {
    updateId: update.updateId,
    name: update.name,
    version: update.version,
    firmwareUrl: update.firmwareUrl,
    size: update.size,
    conditions: update.conditions
  });

  // Enregistrer dans l'historique du véhicule
  vehicle.updateHistory.push({
    firmwareVersion: update.version,
    status: 'scheduled',
    startedAt: new Date()
  });

  await vehicle.save();

  return {
    success: true,
    message: 'Mise à jour envoyée au véhicule',
    updateId: update.updateId
  };
}

module.exports = {
  checkUpdateConditions,
  sendUpdateToVehicle
};
