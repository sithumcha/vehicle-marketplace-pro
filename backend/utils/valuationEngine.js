const Vehicle = require('../models/Vehicle');

// Simple dictionary of baseline MSRPs for key makes/models for our fallback engine
const BASE_MSRPS = {
  toyota: { camry: 28000, rav4: 30000, prius: 29000, default: 30000 },
  honda: { civic: 26000, accord: 29000, crv: 31000, default: 29000 },
  ford: { f150: 45000, mustang: 38000, explorer: 39000, default: 40000 },
  bmw: { '3 series': 45000, '5 series': 58000, x5: 66000, default: 55000 },
  tesla: { 'model 3': 40000, 'model y': 48000, 'model s': 85000, default: 50000 },
  chevrolet: { silverado: 43000, corvette: 70000, bolt: 28000, default: 38000 },
  porsche: { '911': 115000, cayenne: 75000, default: 95000 }
};

const getHeuristicMarketValue = (make, model, year, mileage) => {
  const cleanMake = make.toLowerCase().trim();
  const cleanModel = model.toLowerCase().trim();
  
  // Find MSRP baseline
  const makeData = BASE_MSRPS[cleanMake] || { default: 35000 };
  const baseMSRP = makeData[cleanModel] || makeData.default || 35000;
  
  // Depreciate based on age
  const currentYear = new Date().getFullYear();
  const age = Math.max(0, currentYear - year);
  
  let depreciatedValue = baseMSRP;
  
  // Apply age depreciation (15% first year, 8% subsequent years, minimum 20% value)
  for (let i = 0; i < age; i++) {
    if (i === 0) {
      depreciatedValue *= 0.85;
    } else {
      depreciatedValue *= 0.92;
    }
  }
  
  // Apply mileage depreciation ($0.12 per mile, up to max 60% further depreciation)
  const mileageDepreciation = Math.min(baseMSRP * 0.60, mileage * 0.12);
  depreciatedValue = Math.max(baseMSRP * 0.15, depreciatedValue - mileageDepreciation);
  
  return Math.round(depreciatedValue);
};

const calculateValuation = async (vehicle) => {
  const { make, model, year, price, mileage, _id } = vehicle;
  
  try {
    // 1. Try DB Aggregation to find average of similar vehicles (same make/model, within 2 years, active)
    const similarVehicles = await Vehicle.aggregate([
      {
        $match: {
          _id: { $ne: _id },
          make: { $regex: new RegExp(`^${make}$`, 'i') },
          model: { $regex: new RegExp(`^${model}$`, 'i') },
          year: { $gte: year - 2, $lte: year + 2 },
          status: 'Active'
        }
      },
      {
        $group: {
          _id: null,
          avgPrice: { $avg: '$price' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
          count: { $sum: 1 }
        }
      }
    ]);
    
    let marketAvg = 0;
    let isHeuristic = false;
    
    if (similarVehicles.length > 0 && similarVehicles[0].count >= 2) {
      marketAvg = Math.round(similarVehicles[0].avgPrice);
    } else {
      // 2. Fall back to heuristic depreciation calculations
      marketAvg = getHeuristicMarketValue(make, model, year, mileage);
      isHeuristic = true;
    }
    
    const diff = price - marketAvg;
    const diffPercent = marketAvg > 0 ? (diff / marketAvg) * 100 : 0;
    
    let rating = 'Fair';
    let label = 'Fair Deal';
    let color = '#FBBF24'; // Yellow
    
    if (diffPercent <= -10) {
      rating = 'Underpriced';
      label = 'Great Deal';
      color = '#10B981'; // Green
    } else if (diffPercent >= 10) {
      rating = 'Overpriced';
      label = 'Premium Price';
      color = '#EF4444'; // Red
    }
    
    return {
      currentPrice: price,
      marketAverage: marketAvg,
      difference: diff,
      differencePercent: Math.round(diffPercent * 10) / 10,
      rating,
      label,
      color,
      isHeuristic,
      lowRange: Math.round(marketAvg * 0.9),
      highRange: Math.round(marketAvg * 1.1)
    };
  } catch (err) {
    console.error('Valuation engine error:', err);
    // Safe fallback in case of db errors
    const fallbackAvg = getHeuristicMarketValue(make, model, year, mileage);
    return {
      currentPrice: price,
      marketAverage: fallbackAvg,
      difference: price - fallbackAvg,
      differencePercent: 0,
      rating: 'Fair',
      label: 'Fair Deal',
      color: '#FBBF24',
      isHeuristic: true,
      lowRange: Math.round(fallbackAvg * 0.9),
      highRange: Math.round(fallbackAvg * 1.1)
    };
  }
};

module.exports = {
  calculateValuation,
  getHeuristicMarketValue
};
