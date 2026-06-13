const Analytics = require('../models/Analytics');
const Vehicle = require('../models/Vehicle');
const mongoose = require('mongoose');

const getAgentAnalytics = async (req, res) => {
  const agentId = req.user.id;
  const matchAgent = { agentId: new mongoose.Types.ObjectId(agentId) };

  try {
    // 1. Get summary counters (Impressions, Clicks, Leads)
    const summaryCounters = await Analytics.aggregate([
      { $match: matchAgent },
      {
        $group: {
          _id: '$eventType',
          count: { $sum: 1 }
        }
      }
    ]);

    const stats = { impressions: 0, clicks: 0, leads: 0 };
    summaryCounters.forEach(item => {
      if (item._id === 'impression') stats.impressions = item.count;
      if (item._id === 'click') stats.clicks = item.count;
      if (item._id === 'lead') stats.leads = item.count;
    });

    // Calculate overall CTR
    const ctr = stats.impressions > 0 ? (stats.clicks / stats.impressions) * 100 : 0;
    stats.ctr = Math.round(ctr * 100) / 100;

    // 2. Get monthly conversions CTR (Timeline for line/bar charts)
    const timelineData = await Analytics.aggregate([
      { $match: matchAgent },
      {
        $group: {
          _id: {
            year: { $year: '$timestamp' },
            month: { $month: '$timestamp' },
            type: '$eventType'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Format timeline data
    const monthlyMap = {};
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    timelineData.forEach(item => {
      const year = item._id.year;
      const monthIdx = item._id.month - 1;
      const key = `${monthNames[monthIdx]} ${year}`;
      const type = item._id.type;

      if (!monthlyMap[key]) {
        monthlyMap[key] = { name: key, impressions: 0, clicks: 0, leads: 0 };
      }
      
      if (type === 'impression') monthlyMap[key].impressions = item.count;
      if (type === 'click') monthlyMap[key].clicks = item.count;
      if (type === 'lead') monthlyMap[key].leads = item.count;
    });

    const monthlySummary = Object.values(monthlyMap).map(m => {
      const rate = m.impressions > 0 ? (m.clicks / m.impressions) * 100 : 0;
      m.ctr = Math.round(rate * 100) / 100;
      return m;
    });

    // 3. Get top performance listings
    const topVehicles = await Vehicle.find({ seller: agentId })
      .sort({ views: -1 })
      .limit(5)
      .select('title make model price views clicks status');

    // 4. Device split breakdown
    const deviceBreakdown = await Analytics.aggregate([
      { $match: { ...matchAgent, eventType: 'impression' } },
      {
        $group: {
          _id: '$deviceType',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      summary: stats,
      timeline: monthlySummary,
      topPerforming: topVehicles,
      devices: deviceBreakdown.map(d => ({ name: d._id, value: d.count }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Records lead trigger click
const recordLeadClick = async (req, res) => {
  const { vehicleId } = req.body;
  
  try {
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }
    
    vehicle.clicks = (vehicle.clicks || 0) + 1;
    await vehicle.save();
    
    await Analytics.create({
      vehicleId,
      agentId: vehicle.seller,
      eventType: 'lead',
      deviceType: req.headers['user-agent']?.includes('Mobile') ? 'mobile' : 'desktop'
    });
    
    res.json({ success: true, message: 'Lead recorded successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAgentAnalytics,
  recordLeadClick
};
