const mongoose = require('mongoose');

const AnalyticsSchema = new mongoose.Schema({
  vehicleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: true
  },
  agentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  eventType: {
    type: String,
    enum: ['impression', 'click', 'lead'],
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  deviceType: {
    type: String,
    enum: ['desktop', 'mobile', 'tablet', 'unknown'],
    default: 'unknown'
  },
  ipAddress: {
    type: String,
    default: ''
  }
});

// Create indexes for aggregations
AnalyticsSchema.index({ agentId: 1, eventType: 1, timestamp: -1 });
AnalyticsSchema.index({ vehicleId: 1, eventType: 1 });

module.exports = mongoose.model('Analytics', AnalyticsSchema);
