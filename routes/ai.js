const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const Update = require('../models/Update');
const {
  predictUpdateForUser,
  predictUpdateForFleet,
  suggestUpdates,
  smartUpdateOrchestrator,
  experienceAdvisor,
  fleetArchitectAdvisor
} = require('../services/aiService');

// Prédire les mises à jour pour un utilisateur selon ses habitudes
router.post('/predict/user/:vin', async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({ vin: req.params.vin });
    if (!vehicle) {
      return res.status(404).json({ error: 'Véhicule non trouvé' });
    }

    const predictions = await predictUpdateForUser(vehicle);
    res.json({ success: true, predictions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Prédire les mises à jour pour la flotte selon les expériences terrain
router.post('/predict/fleet', async (req, res) => {
  try {
    const vehicles = await Vehicle.find();
    const predictions = await predictUpdateForFleet(vehicles);
    res.json({ success: true, predictions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtenir des suggestions de mises à jour pour le constructeur
router.get('/suggestions', async (req, res) => {
  try {
    const vehicles = await Vehicle.find();
    const suggestions = await suggestUpdates(vehicles);
    res.json({ success: true, suggestions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mission 1 - Business de l'Expérience (Utilisateur)
router.post('/experience-advisor/:vin', async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({ vin: req.params.vin });
    if (!vehicle) {
      return res.status(404).json({ ok: false, error: 'Véhicule non trouvé' });
    }

    const advisory = await experienceAdvisor(vehicle);
    const io = req.app.get('io');

    // Propager les offres au cockpit sous forme de notifications IA
    if (io && vehicle.socketId && advisory.offers && advisory.offers.length) {
      advisory.offers.forEach((offer) => {
        io.to(vehicle.socketId).emit('ia-notification', {
          type: 'ia',
          title: offer.title,
          message: offer.tagline || offer.message,
          vin: vehicle.vin,
          offer
        });
      });
    }

    res.json({ ok: true, advisory });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Mission 2 - Architecte de Flotte (Constructeur)
router.post('/fleet-architect', async (req, res) => {
  try {
    const vehicles = await Vehicle.find();
    const insights = await fleetArchitectAdvisor(vehicles);
    res.json({ ok: true, insights });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Smart Update Orchestrator
router.post('/smart-update-orchestrator', async (req, res) => {
  try {
    const io = req.app.get('io');
    const result = await smartUpdateOrchestrator(io);
    res.json(result);
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

module.exports = router;
