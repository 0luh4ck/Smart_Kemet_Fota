/**
 * Service pour communiquer avec le serveur Python IA
 */
const axios = require('axios');

const PYTHON_AI_URL = process.env.PYTHON_AI_URL || 'http://localhost:8001';

/**
 * Convertit un véhicule MongoDB en format pour l'API Python
 */
function vehicleToPythonFormat(vehicle) {
  return {
    vin: vehicle.vin,
    health: vehicle.health || 100.0,
    battery: vehicle.battery || 100.0,
    status: vehicle.status || 'OPTIMAL',
    networkCoverage: vehicle.networkCoverage || 100.0,
    isOnline: vehicle.isOnline || false,
    isCharging: vehicle.isCharging || false,
    isMoving: vehicle.isMoving || false,
    totalKm: vehicle.totalKm || 0.0,
    drivingHours: vehicle.drivingHours || 0.0,
    lifetime: vehicle.lifetime || 100.0,
    type: vehicle.type || 'EZO'
  };
}

/**
 * Prédit les problèmes d'un véhicule en utilisant le modèle Python
 */
async function predictVehicleProblems(vehicle) {
  try {
    const vehicleData = vehicleToPythonFormat(vehicle);
    const response = await axios.post(`${PYTHON_AI_URL}/predict/vehicle`, vehicleData);
    return response.data.prediction;
  } catch (error) {
    console.error('[Python AI] Erreur prédiction véhicule:', error.message);
    // Fallback sur logique simple si le service Python n'est pas disponible
    return {
      has_problems: vehicle.health < 70 || vehicle.status === 'CRITIQUE',
      risk_score: vehicle.health < 70 ? 75 : 30,
      risk_category: vehicle.health < 70 ? 'Élevé' : 'Moyen',
      confidence: 0.7,
      recommended_updates: []
    };
  }
}

/**
 * Analyse la santé globale de la flotte
 */
async function analyzeFleetHealth(vehicles) {
  try {
    const vehiclesData = vehicles.map(vehicleToPythonFormat);
    const response = await axios.post(`${PYTHON_AI_URL}/analyze/fleet`, {
      vehicles: vehiclesData
    });
    return response.data.analysis;
  } catch (error) {
    console.error('[Python AI] Erreur analyse flotte:', error.message);
    // Fallback
    const total = vehicles.length;
    const avgHealth = vehicles.reduce((sum, v) => sum + (v.health || 100), 0) / total;
    const avgBattery = vehicles.reduce((sum, v) => sum + (v.battery || 100), 0) / total;
    return {
      total,
      average_health: Math.round(avgHealth),
      average_battery: Math.round(avgBattery),
      at_risk_count: vehicles.filter(v => v.health < 70).length,
      critical_count: vehicles.filter(v => v.health < 50 || v.status === 'CRITIQUE').length,
      at_risk_percentage: Math.round((vehicles.filter(v => v.health < 70).length / total) * 100)
    };
  }
}

/**
 * Obtient les recommandations de mise à jour pour un véhicule
 */
async function getVehicleRecommendations(vehicle) {
  try {
    const vehicleData = vehicleToPythonFormat(vehicle);
    const response = await axios.post(`${PYTHON_AI_URL}/recommendations/vehicle`, vehicleData);
    return response.data.recommendations;
  } catch (error) {
    console.error('[Python AI] Erreur recommandations:', error.message);
    return [];
  }
}

module.exports = {
  predictVehicleProblems,
  analyzeFleetHealth,
  getVehicleRecommendations
};
