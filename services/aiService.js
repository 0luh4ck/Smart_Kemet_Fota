const Vehicle = require('../models/Vehicle');
const Update = require('../models/Update');
const pythonAI = require('./pythonAIService');

/**
 * Prédit les mises à jour optimales pour un utilisateur selon ses habitudes de conduite
 * Utilise maintenant le modèle Python IA
 */
async function predictUpdateForUser(vehicle) {
  // Utiliser le modèle Python pour prédire les problèmes
  const aiPrediction = await pythonAI.predictVehicleProblems(vehicle);
  
  const predictions = [];
  const now = new Date();
  const hour = now.getHours();

  // Analyser les habitudes de conduite
  const avgDrivingHours = vehicle.drivingHours / Math.max(1, Math.ceil((now - vehicle.createdAt) / (1000 * 60 * 60 * 24)));
  
  // Prédire le meilleur moment pour la mise à jour
  let bestTime = null;
  let confidence = aiPrediction.confidence || 0.7;

  // Si l'utilisateur charge souvent la nuit
  if (vehicle.isNightCharging) {
    bestTime = '22h-6h (Charge nocturne)';
    confidence = Math.max(confidence, 0.9);
  } else if (hour >= 22 || hour <= 6) {
    bestTime = 'Maintenant (Nuit)';
    confidence = Math.max(confidence, 0.8);
  } else {
    bestTime = '22h-6h (Recommandé)';
    confidence = Math.max(confidence, 0.7);
  }

  // Utiliser les recommandations du modèle Python
  if (aiPrediction.recommended_updates && aiPrediction.recommended_updates.length > 0) {
    aiPrediction.recommended_updates.forEach(update => {
      const priorityMap = {
        'CRITIQUE': 'critical',
        'HAUTE': 'high',
        'MOYENNE': 'medium',
        'BASSE': 'low'
      };
      
      predictions.push({
        type: update.type.toLowerCase().replace(' ', '_'),
        priority: priorityMap[update.severity] || 'medium',
        reason: update.details || update.description,
        suggestedUpdate: update.description,
        bestTime,
        confidence: aiPrediction.confidence || 0.8
      });
    });
  }

  // Ajouter des prédictions basées sur l'utilisation si pas de problèmes détectés
  if (predictions.length === 0) {
    if (avgDrivingHours > 4) {
      predictions.push({
        type: 'performance',
        priority: 'high',
        reason: 'Utilisation intensive détectée',
        suggestedUpdate: 'Optimisation des performances',
        bestTime,
        confidence
      });
    }

    if (vehicle.battery < 60) {
      predictions.push({
        type: 'battery',
        priority: 'medium',
        reason: 'Efficacité de la batterie réduite',
        suggestedUpdate: 'Optimisation de la gestion de batterie',
        bestTime,
        confidence: 0.75
      });
    }
  }

  return {
    vehicle: vehicle.vin,
    predictions,
    bestUpdateTime: bestTime,
    overallConfidence: confidence,
    riskScore: aiPrediction.risk_score,
    riskCategory: aiPrediction.risk_category,
    hasProblems: aiPrediction.has_problems
  };
}

/**
 * Prédit les mises à jour pour toute la flotte selon les expériences terrain
 * Utilise maintenant le modèle Python IA
 */
async function predictUpdateForFleet(vehicles) {
  if (vehicles.length === 0) {
    return {
      total: 0,
      averageHealth: 0,
      averageBattery: 0,
      commonIssues: {},
      updateRecommendations: []
    };
  }

  // Utiliser le service Python pour analyser la flotte
  const fleetAnalysis = await pythonAI.analyzeFleetHealth(vehicles);

  const fleetStats = {
    total: fleetAnalysis.total,
    averageHealth: fleetAnalysis.average_health,
    averageBattery: fleetAnalysis.average_battery,
    commonIssues: {
      low_health: fleetAnalysis.at_risk_count,
      critical: fleetAnalysis.critical_count
    },
    updateRecommendations: []
  };

  // Générer des recommandations basées sur l'analyse Python
  if (fleetAnalysis.at_risk_percentage > 30) {
    fleetStats.updateRecommendations.push({
      type: 'fleet_health',
      priority: 'high',
      description: `${fleetAnalysis.at_risk_percentage}% de la flotte présente des risques`,
      suggestedAction: 'Déployer une mise à jour de maintenance sur toute la flotte',
      affectedVehicles: fleetAnalysis.at_risk_count
    });
  }

  if (fleetAnalysis.critical_count > 0) {
    fleetStats.updateRecommendations.push({
      type: 'critical_maintenance',
      priority: 'critical',
      description: `${fleetAnalysis.critical_count} véhicule(s) en état critique`,
      suggestedAction: 'Intervention immédiate requise',
      affectedVehicles: fleetAnalysis.critical_count
    });
  }

  if (fleetAnalysis.average_health < 75) {
    fleetStats.updateRecommendations.push({
      type: 'preventive_maintenance',
      priority: 'high',
      description: 'Santé moyenne de la flotte en dessous du seuil optimal',
      suggestedAction: 'Mise à jour préventive recommandée',
      affectedVehicles: vehicles.length
    });
  }

  return fleetStats;
}

/**
 * Suggère des mises à jour au constructeur pour satisfaire sa flotte
 */
async function suggestUpdates(vehicles) {
  const suggestions = [];
  
  // Analyser les patterns de la flotte
  const updates = await Update.find({ status: 'completed' });
  const successfulUpdates = updates.filter(u => 
    u.targetVehicles.some(tv => tv.status === 'completed')
  );

  // Suggérer des mises à jour basées sur les problèmes communs
  const vehiclesWithIssues = vehicles.filter(v => v.health < 70 || v.status === 'CRITIQUE');
  
  if (vehiclesWithIssues.length > 0) {
    suggestions.push({
      category: 'maintenance',
      title: 'Mise à jour de maintenance critique',
      description: `${vehiclesWithIssues.length} véhicule(s) nécessitent une attention immédiate`,
      priority: 'critical',
      estimatedImpact: `${Math.round((vehiclesWithIssues.length / vehicles.length) * 100)}% de la flotte`,
      recommendedFeatures: [
        'Optimisation du système de diagnostic',
        'Amélioration de la gestion de la santé',
        'Corrections de bugs critiques'
      ]
    });
  }

  // Suggérer des améliorations basées sur l'utilisation
  const highUsageVehicles = vehicles.filter(v => v.drivingHours > 1000);
  if (highUsageVehicles.length > 0) {
    suggestions.push({
      category: 'performance',
      title: 'Optimisation des performances',
      description: 'Améliorer les performances pour les véhicules à utilisation intensive',
      priority: 'high',
      estimatedImpact: `${highUsageVehicles.length} véhicule(s)`,
      recommendedFeatures: [
        'Optimisation de la consommation énergétique',
        'Amélioration de la réactivité du système',
        'Nouvelles fonctionnalités de conduite'
      ]
    });
  }

  // Suggérer des mises à jour préventives
  suggestions.push({
    category: 'preventive',
    title: 'Mise à jour préventive',
    description: 'Maintenir la flotte à jour avec les dernières améliorations',
    priority: 'medium',
    estimatedImpact: 'Toute la flotte',
    recommendedFeatures: [
      'Corrections de sécurité',
      'Améliorations de stabilité',
      'Nouvelles fonctionnalités optionnelles'
    ]
  });

  return {
    totalSuggestions: suggestions.length,
    suggestions,
    generatedAt: new Date()
  };
}

/**
 * Smart Update Orchestrator - Mise à jour intelligente automatique
 * Scanne tous les véhicules branchés et à l'arrêt entre 02h00 et 05h00
 */
async function smartUpdateOrchestrator(io) {
  const now = new Date();
  const hour = now.getHours();

  // Vérifier si on est dans la fenêtre de charge nocturne (02h-05h)
  if (hour < 2 || hour >= 5) {
    return {
      ok: false,
      reason: 'Hors fenêtre de charge nocturne (02h-05h)',
      currentHour: hour
    };
  }

  // Filtrer les véhicules branchés et à l'arrêt
  const candidates = await Vehicle.find({
    isCharging: true,
    isMoving: false,
    isOnline: true
  });

  if (candidates.length === 0) {
    return {
      ok: false,
      reason: 'Aucun véhicule branché et à l\'arrêt disponible'
    };
  }

  // Chercher une mise à jour d'optimisation IA
  const update = await Update.findOne({
    $or: [
      { name: /Optimisation.*IA/i },
      { name: /IA.*Optimisation/i },
      { description: /Optimisation.*IA/i }
    ],
    status: 'active'
  });

  const impacted = [];

  for (const vehicle of candidates) {
    // Calculer l'impact sur le State of Health (SOH)
    const sohBefore = vehicle.health;
    // Amélioration de 1-3% selon l'état actuel
    const improvement = Math.min(3, Math.max(1, (100 - sohBefore) * 0.05));
    const sohAfter = Math.min(100, sohBefore + improvement);

    impacted.push({
      vin: vehicle.vin,
      sohBefore: Math.round(sohBefore * 10) / 10,
      sohAfter: Math.round(sohAfter * 10) / 10,
      delta: Math.round(improvement * 10) / 10
    });

    // Envoyer notification au cockpit si le véhicule est connecté
    if (io && vehicle.socketId) {
      io.to(vehicle.socketId).emit('ia-notification', {
        type: 'ia',
        title: 'Optimisation IA prête',
        message: 'Optimisation de l\'IA prête pour installation (fenêtre 02h-05h).',
        vin: vehicle.vin,
        sohBefore,
        sohAfter,
        improvement: Math.round(improvement * 10) / 10
      });
    }

    // Mettre à jour le SOH dans la base de données
    vehicle.health = sohAfter;
    await vehicle.save();
  }

  return {
    ok: true,
    count: impacted.length,
    impacted,
    updateId: update ? update.updateId : null
  };
}

/**
 * Mission 1 - Business de l'Expérience (Utilisateur)
 * Analyse le style de conduite et propose des packs dynamiques
 */
async function experienceAdvisor(vehicle) {
  const offers = [];

  // Heuristiques simples basées sur les données disponibles
  const km = vehicle.totalKm || 0;
  const hours = vehicle.drivingHours || 1;
  const kmPerHour = km / Math.max(1, hours);

  // Conduite sportive si moyenne élevée ou champ dédié
  const isSportyDriver =
    kmPerHour > 60 ||
    (vehicle.drivingProfile && vehicle.drivingProfile.style === 'sport');

  // Conduite nocturne si ratio nuit élevé ou charge nocturne fréquente
  const nightRatio =
    (vehicle.drivingProfile && vehicle.drivingProfile.nightDrivingRatio) || 0;
  const isNightDriver = nightRatio > 0.5 || vehicle.isNightCharging === true;

  if (isSportyDriver) {
    offers.push({
      code: 'dynamic_handling_plus',
      title: 'Pack Dynamic Handling Plus',
      message:
        "Votre style de conduite révèle une recherche permanente de précision et de réactivité. Activez le pack Dynamic Handling Plus pour une suspension plus réactive, un châssis affûté et un comportement parfaitement maîtrisé dans les virages.",
      benefit:
        "Suspension pilotée plus ferme en conduite dynamique, meilleure stabilité en appui, précision accrue du volant.",
      pricing: {
        type: 'one-time',
        currency: 'EUR',
        amount: 299.0
      },
      tagline: "Votre style de conduite mérite une suspension à votre niveau. Activer l'option Sport+ ?"
    });
  }

  if (isNightDriver) {
    offers.push({
      code: 'night_vision_ultra',
      title: 'Night Vision Ultra',
      message:
        "Votre véhicule vit quand les routes se vident. Night Vision Ultra augmente votre champ de vision nocturne et détecte les dangers avant qu’ils n’entrent dans votre zone de confort.",
      benefit:
        "Caméra nocturne avancée, détection précoce des piétons et animaux, affichage optimisé pour vision basse luminosité.",
      pricing: {
        type: 'monthly',
        currency: 'EUR',
        amount: 19.9
      },
      tagline:
        "Vous dominez la nuit. Activez Night Vision Ultra pour voir au-delà de vos phares ?"
    });

    offers.push({
      code: 'adaptive_matrix_led',
      title: 'Adaptive Matrix LED',
      message:
        "Votre conduite nocturne mérite une signature lumineuse à la hauteur. Adaptive Matrix LED adapte en temps réel le faisceau pour optimiser visibilité et confort des autres usagers.",
      benefit:
        "Éclairage adaptatif, faisceau anti-éblouissement, portée optimisée selon la vitesse et l’environnement.",
      pricing: {
        type: 'one-time',
        currency: 'EUR',
        amount: 449.0
      },
      tagline:
        "Faites passer vos nuits au niveau supérieur. Activer Adaptive Matrix LED maintenant ?"
    });
  }

  return {
    vin: vehicle.vin,
    driverProfile: {
      kmPerHour: Math.round(kmPerHour * 10) / 10,
      isSportyDriver,
      isNightDriver
    },
    offers
  };
}

/**
 * Mission 2 - Architecte de Flotte (Constructeur)
 * Analyse la répartition de la flotte et les zones de stress
 */
async function fleetArchitectAdvisor(vehicles) {
  if (!vehicles || vehicles.length === 0) {
    return {
      totalVehicles: 0,
      highHeatZones: [],
      stressZones: [],
      strategicOpportunities: []
    };
  }

  const total = vehicles.length;
  const climateStats = {};
  const stressStats = {};

  vehicles.forEach((v) => {
    const region = (v.region || v.location || 'Inconnue').toString();
    const climate =
      (v.climateZone ||
        (region.match(/tropic|desert|sahel|equator/i) ? 'tropical' : 'temperate')) +
      '';

    // Densité par climat
    if (!climateStats[climate]) {
      climateStats[climate] = { count: 0, regions: {} };
    }
    climateStats[climate].count += 1;
    climateStats[climate].regions[region] =
      (climateStats[climate].regions[region] || 0) + 1;

    // Zones de stress de freinage si données disponibles
    const brakingScore =
      (v.stressProfile && v.stressProfile.brakingScore) || 0;
    if (brakingScore > 0.7) {
      if (!stressStats[region]) {
        stressStats[region] = {
          vehicles: 0,
          avgBrakingScore: 0
        };
      }
      const zone = stressStats[region];
      zone.avgBrakingScore =
        (zone.avgBrakingScore * zone.vehicles + brakingScore) /
        (zone.vehicles + 1);
      zone.vehicles += 1;
    }
  });

  const strategicOpportunities = [];
  const highHeatZones = [];

  // Analyse des zones à forte chaleur
  const tropical = climateStats['tropical'] || { count: 0, regions: {} };
  const tropicalRatio = tropical.count / total;

  if (tropicalRatio >= 0.6) {
    const mainRegions = Object.entries(tropical.regions)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, count]) => ({ name, count }));

    strategicOpportunities.push({
      mission: 'CoolingEvolution',
      title:
        "Programme de Refroidissement Liquide Renforcé – Anticiper la chaleur, préserver la performance",
      narrative:
        "Plus de 60% de votre flotte évolue dans des environnements thermiques exigeants. C’est une opportunité stratégique pour renforcer la longévité batterie et la stabilité des performances.",
      recommendation:
        "Déployer une mise à jour préventive du système de refroidissement liquide sur les zones à forte chaleur identifiées.",
      expectedImpact:
        "Réduction du vieillissement thermique, stabilité des performances en charge, confiance accrue des conducteurs en conditions extrêmes.",
      tropicalRatio: Math.round(tropicalRatio * 100),
      mainRegions
    });

    highHeatZones.push({
      ratio: Math.round(tropicalRatio * 100),
      regions: mainRegions
    });
  }

  // Analyse des zones de stress de freinage
  const stressZones = Object.entries(stressStats)
    .filter(([, z]) => z.vehicles >= 5 || z.avgBrakingScore > 0.8)
    .map(([region, z]) => ({
      region,
      vehicles: z.vehicles,
      avgBrakingScore: Math.round(z.avgBrakingScore * 100) / 100
    }));

  if (stressZones.length > 0) {
    strategicOpportunities.push({
      mission: 'RegenerativeBrakingOptimization',
      title:
        "Optimisation ciblée du freinage régénératif – Transformer le stress urbain en énergie",
      narrative:
        "Certaines zones révèlent un pattern de freinages brusques récurrents. Plutôt que de subir ces contraintes, Kemet OS vous propose de les convertir en avantage énergétique.",
      recommendation:
        "Ajuster dynamiquement les lois de freinage régénératif par zone via FOTA pour lisser les contraintes, réduire l’usure mécanique et améliorer la récupération d’énergie.",
      zones: stressZones
    });
  }

  return {
    totalVehicles: total,
    highHeatZones,
    stressZones,
    strategicOpportunities,
    generatedAt: new Date()
  };
}

module.exports = {
  predictUpdateForUser,
  predictUpdateForFleet,
  suggestUpdates,
  smartUpdateOrchestrator,
  experienceAdvisor,
  fleetArchitectAdvisor
};
