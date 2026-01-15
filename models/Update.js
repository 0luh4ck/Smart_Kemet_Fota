const mongoose = require('mongoose');

const UpdateSchema = new mongoose.Schema({
  updateId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  version: {
    type: String,
    required: true
  },
  firmwareUrl: {
    type: String,
    required: true
  },
  size: {
    type: Number, // en Mo
    required: true
  },
  targetVehicles: [{
    vin: String,
    status: {
      type: String,
      enum: ['pending', 'scheduled', 'downloading', 'installing', 'completed', 'failed'],
      default: 'pending'
    },
    scheduledAt: Date,
    startedAt: Date,
    completedAt: Date,
    error: String
  }],
  conditions: {
    minBattery: {
      type: Number,
      default: 20
    },
    minNetworkCoverage: {
      type: Number,
      default: 50
    },
    requiresCharging: {
      type: Boolean,
      default: false
    },
    requiresNightCharging: {
      type: Boolean,
      default: false
    },
    requiresStopped: {
      type: Boolean,
      default: true
    }
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  createdBy: {
    type: String,
    default: 'admin'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'completed', 'cancelled'],
    default: 'draft'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Update', UpdateSchema);
