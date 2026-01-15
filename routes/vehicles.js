const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Vehicle = require('../models/Vehicle');

// Middleware pour vérifier la connexion MongoDB
const checkMongoConnection = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ 
      error: 'MongoDB non disponible', 
      message: 'Veuillez démarrer MongoDB ou configurer MongoDB Atlas dans .env' 
    });
  }
  next();
};

// Créer un nouveau véhicule
router.post('/create', checkMongoConnection, async (req, res) => {
  try {
    const { vin } = req.body;
    
    if (!vin) {
      return res.status(400).json({ error: 'VIN requis' });
    }

    // Vérifier si le véhicule existe déjà
    const existing = await Vehicle.findOne({ vin });
    if (existing) {
      return res.status(400).json({ error: 'Véhicule déjà existant' });
    }

    // Déterminer le type depuis le VIN
    let type = 'EZO';
    if (vin.includes('RED')) type = 'RED';
    if (vin.includes('SIL')) type = 'SIL';

    const vehicle = new Vehicle({
      vin,
      type,
      health: Math.floor(Math.random() * 30) + 70,
      battery: Math.floor(Math.random() * 20) + 80,
      networkCoverage: Math.floor(Math.random() * 30) + 70,
      lifetime: Math.floor(Math.random() * 20) + 80
    });

    await vehicle.save();
    
    const io = req.app.get('io');
    if (io) {
      io.emit('vehicle-created', vehicle.toObject());
    }

    res.json({ success: true, vehicle });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtenir tous les véhicules
router.get('/all', checkMongoConnection, async (req, res) => {
  try {
    const vehicles = await Vehicle.find().sort({ createdAt: -1 });
    res.json({ success: true, vehicles });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtenir un véhicule par VIN
router.get('/:vin', checkMongoConnection, async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({ vin: req.params.vin });
    if (!vehicle) {
      return res.status(404).json({ error: 'Véhicule non trouvé' });
    }
    res.json({ success: true, vehicle });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mettre à jour les fonctionnalités d'un véhicule
router.put('/:vin/features', async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({ vin: req.params.vin });
    if (!vehicle) {
      return res.status(404).json({ error: 'Véhicule non trouvé' });
    }

    vehicle.features = req.body.features || vehicle.features;
    await vehicle.save();

    const io = req.app.get('io');
    if (io && vehicle.socketId) {
      io.to(vehicle.socketId).emit('features-updated', vehicle.features);
    }

    res.json({ success: true, vehicle });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Simuler la dégradation de la durée de vie
router.post('/simulate-degradation', async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ isOnline: true });
    const updated = [];

    for (const vehicle of vehicles) {
      vehicle.degradeLifetime();
      await vehicle.save();
      updated.push(vehicle);
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('vehicles-updated', updated.map(v => v.toObject()));
    }

    res.json({ success: true, updated: updated.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
