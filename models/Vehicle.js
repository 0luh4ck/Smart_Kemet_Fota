const mongoose = require('mongoose');

const VehicleSchema = new mongoose.Schema({
  vin: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  type: {
    type: String,
    enum: ['EZO', 'RED', 'SIL'],
    required: true
  },
  health: {
    type: Number,
    default: 100,
    min: 0,
    max: 100
  },
  battery: {
    type: Number,
    default: 100,
    min: 0,
    max: 100
  },
  status: {
    type: String,
    enum: ['OPTIMAL', 'STABLE', 'ATTENTION', 'CRITIQUE'],
    default: 'OPTIMAL'
  },
  isOnline: {
    type: Boolean,
    default: false
  },
  socketId: {
    type: String,
    default: null
  },
  networkCoverage: {
    type: Number,
    default: 100,
    min: 0,
    max: 100
  },
  isCharging: {
    type: Boolean,
    default: false
  },
  isMoving: {
    type: Boolean,
    default: false
  },
  isNightCharging: {
    type: Boolean,
    default: false
  },
  currentFirmware: {
    type: String,
    default: '1.0.0'
  },
  lastUpdate: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lifetime: {
    type: Number,
    default: 100,
    min: 0,
    max: 100
  },
  totalKm: {
    type: Number,
    default: 0
  },
  drivingHours: {
    type: Number,
    default: 0
  },
  features: [{
    name: String,
    version: String,
    enabled: Boolean,
    installedAt: Date
  }],
  updateHistory: [{
    firmwareVersion: String,
    status: String,
    startedAt: Date,
    completedAt: Date,
    error: String
  }]
}, {
  timestamps: true
});

// Méthode pour dégrader la durée de vie
VehicleSchema.methods.degradeLifetime = function() {
  const degradationRate = 0.01 + (Math.random() * 0.02); // Entre 0.01 et 0.03%
  this.lifetime = Math.max(0, this.lifetime - degradationRate);
  this.health = Math.max(0, this.health - (degradationRate * 0.5));
  
  // Mettre à jour le statut selon la santé
  if (this.health >= 90) {
    this.status = 'OPTIMAL';
  } else if (this.health >= 70) {
    this.status = 'STABLE';
  } else if (this.health >= 50) {
    this.status = 'ATTENTION';
  } else {
    this.status = 'CRITIQUE';
  }
  
  return this;
};

module.exports = mongoose.model('Vehicle', VehicleSchema);
