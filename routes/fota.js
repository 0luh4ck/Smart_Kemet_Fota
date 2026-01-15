const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Vehicle = require('../models/Vehicle');
const Update = require('../models/Update');
const { checkUpdateConditions, sendUpdateToVehicle } = require('../services/fotaService');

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

// Créer une nouvelle mise à jour
router.post('/create', checkMongoConnection, async (req, res) => {
  try {
    const {
      name,
      description,
      version,
      firmwareUrl,
      size,
      targetVehicles,
      conditions,
      priority
    } = req.body;

    const updateId = `UPDATE-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const update = new Update({
      updateId,
      name,
      description,
      version,
      firmwareUrl,
      size,
      targetVehicles: targetVehicles || [],
      conditions: conditions || {},
      priority: priority || 'medium'
    });

    await update.save();
    res.json({ success: true, update });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lancer une mise à jour sur un véhicule
router.post('/deploy/:updateId/:vin', checkMongoConnection, async (req, res) => {
  try {
    const update = await Update.findOne({ updateId: req.params.updateId });
    if (!update) {
      return res.status(404).json({ error: 'Mise à jour non trouvée' });
    }

    const vehicle = await Vehicle.findOne({ vin: req.params.vin });
    if (!vehicle) {
      return res.status(404).json({ error: 'Véhicule non trouvé' });
    }

    // Vérifier les conditions avec l'IA
    const canUpdate = await checkUpdateConditions(vehicle, update.conditions);
    
    if (!canUpdate.canProceed) {
      return res.status(400).json({
        error: 'Conditions non remplies',
        reasons: canUpdate.reasons
      });
    }

    // Envoyer la mise à jour au véhicule
    const result = await sendUpdateToVehicle(vehicle, update, req.app.get('io'));

    // Mettre à jour le statut dans la base de données
    const targetVehicle = update.targetVehicles.find(tv => tv.vin === vehicle.vin);
    if (targetVehicle) {
      targetVehicle.status = 'scheduled';
      targetVehicle.scheduledAt = new Date();
    } else {
      update.targetVehicles.push({
        vin: vehicle.vin,
        status: 'scheduled',
        scheduledAt: new Date()
      });
    }

    await update.save();

    res.json({ success: true, message: 'Mise à jour envoyée', result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtenir toutes les mises à jour
router.get('/all', async (req, res) => {
  try {
    const updates = await Update.find().sort({ createdAt: -1 });
    res.json({ success: true, updates });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtenir le statut d'une mise à jour
router.get('/:updateId/status', async (req, res) => {
  try {
    const update = await Update.findOne({ updateId: req.params.updateId });
    if (!update) {
      return res.status(404).json({ error: 'Mise à jour non trouvée' });
    }
    res.json({ success: true, update });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtenir l'historique des mises à jour d'un véhicule
router.get('/vehicle/:vin/history', async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({ vin: req.params.vin });
    if (!vehicle) {
      return res.status(404).json({ error: 'Véhicule non trouvé' });
    }
    res.json({ success: true, history: vehicle.updateHistory });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
