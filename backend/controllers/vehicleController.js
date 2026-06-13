const Vehicle = require('../models/Vehicle');
const Analytics = require('../models/Analytics');
const User = require('../models/User');
const { calculateValuation } = require('../utils/valuationEngine');

// Get vehicles with Advanced Intelligent Search & Faceted Attributes Counters
const getVehicles = async (req, res) => {
  const { 
    q, make, model, bodyType, transmission, fuelType, features,
    minPrice, maxPrice, minYear, maxYear, minMileage, maxMileage,
    sortBy = 'createdAt', order = 'desc', page = 1, limit = 12 
  } = req.query;

  try {
    // Build match criteria
    const match = { status: 'Active' };

    // Fuzzy text search
    if (q) {
      match.$or = [
        { title: { $regex: q, $options: 'i' } },
        { make: { $regex: q, $options: 'i' } },
        { model: { $regex: q, $options: 'i' } },
        { engine: { $regex: q, $options: 'i' } }
      ];
    }

    // Faceted criteria
    if (make) match.make = { $regex: new RegExp(`^${make}$`, 'i') };
    if (model) match.model = { $regex: new RegExp(`^${model}$`, 'i') };
    if (bodyType) match.bodyType = bodyType;
    if (transmission) match.transmission = transmission;
    if (fuelType) match.fuelType = fuelType;
    if (features) {
      const featuresArray = features.split(',').map(f => f.trim());
      match.features = { $all: featuresArray };
    }

    // Ranges
    if (minPrice || maxPrice) {
      match.price = {};
      if (minPrice) match.price.$gte = Number(minPrice);
      if (maxPrice) match.price.$lte = Number(maxPrice);
    }
    if (minYear || maxYear) {
      match.year = {};
      if (minYear) match.year.$gte = Number(minYear);
      if (maxYear) match.year.$lte = Number(maxYear);
    }
    if (minMileage || maxMileage) {
      match.mileage = {};
      if (minMileage) match.mileage.$gte = Number(minMileage);
      if (maxMileage) match.mileage.$lte = Number(maxMileage);
    }

    // Pagination variables
    const skip = (Number(page) - 1) * Number(limit);
    const limitNum = Number(limit);

    // Build sort criteria
    const sort = {};
    sort[sortBy] = order === 'asc' ? 1 : -1;

    // Use $facet aggregation pipeline to get both paginated results and global counts
    const aggregationPipeline = [
      { $match: match },
      {
        $facet: {
          // Facet 1: Paginated results
          results: [
            { $sort: sort },
            { $skip: skip },
            { $limit: limitNum },
            {
              $lookup: {
                from: 'users',
                localField: 'seller',
                foreignField: '_id',
                as: 'sellerInfo'
              }
            },
            {
              $project: {
                'sellerInfo.password': 0,
                'sellerInfo.mfaSecret': 0
              }
            }
          ],
          // Facet 2: Total count matching search
          totalCount: [
            { $count: 'count' }
          ],
          // Facet 3: Make counts
          makes: [
            { $group: { _id: '$make', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
          ],
          // Facet 4: Body Type counts
          bodyTypes: [
            { $group: { _id: '$bodyType', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
          ],
          // Facet 5: Transmission counts
          transmissions: [
            { $group: { _id: '$transmission', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
          ],
          // Facet 6: Fuel Type counts
          fuelTypes: [
            { $group: { _id: '$fuelType', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
          ],
          // Facet 7: Features counts (unwind the array first)
          features: [
            { $unwind: '$features' },
            { $group: { _id: '$features', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
          ]
        }
      }
    ];

    const [facetResults] = await Vehicle.aggregate(aggregationPipeline);

    const vehicles = facetResults.results || [];
    const total = facetResults.totalCount[0]?.count || 0;
    const facets = {
      makes: facetResults.makes || [],
      bodyTypes: facetResults.bodyTypes || [],
      transmissions: facetResults.transmissions || [],
      fuelTypes: facetResults.fuelTypes || [],
      features: facetResults.features || []
    };

    // Auto-record impressions in the background for all loaded vehicles
    if (vehicles.length > 0) {
      const impressions = vehicles.map(v => ({
        vehicleId: v._id,
        agentId: v.seller,
        eventType: 'impression',
        deviceType: req.headers['user-agent']?.includes('Mobile') ? 'mobile' : 'desktop'
      }));
      Analytics.insertMany(impressions).catch(err => console.error('Impression record error:', err));
    }

    res.json({
      vehicles,
      total,
      pages: Math.ceil(total / limitNum),
      currentPage: Number(page),
      facets
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get single vehicle profile + valuation analysis
const getVehicleById = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)
      .populate('seller', '-password -mfaSecret');
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Increment view count in DB
    vehicle.views = (vehicle.views || 0) + 1;
    await vehicle.save();

    // Trigger Lead Click Tracker/View in background Analytics (as a click event)
    await Analytics.create({
      vehicleId: vehicle._id,
      agentId: vehicle.seller._id,
      eventType: 'click',
      deviceType: req.headers['user-agent']?.includes('Mobile') ? 'mobile' : 'desktop'
    }).catch(err => console.error('Click Analytics Record error:', err));

    // Calculate valuation metrics
    const valuation = await calculateValuation(vehicle);

    res.json({
      vehicle,
      valuation
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create vehicle listing
const createVehicle = async (req, res) => {
  try {
    const vehicleData = {
      ...req.body,
      seller: req.user.id
    };
    
    const vehicle = await Vehicle.create(vehicleData);
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update vehicle listing
const updateVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Enforce listing owner or admin context
    if (vehicle.seller.toString() !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to update this vehicle listing' });
    }

    const previousPrice = vehicle.price;
    const updatedVehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });

    // PRICE DROP ALERTS - If price decreased, trigger background check for wishlist notification triggers
    if (req.body.price && Number(req.body.price) < previousPrice) {
      const newPrice = Number(req.body.price);
      
      // Query users having this vehicle in their wishlist
      const usersToNotify = await User.find({ 'wishlist.vehicleId': vehicle._id });
      
      usersToNotify.forEach(async (usr) => {
        const item = usr.wishlist.find(w => w.vehicleId.toString() === vehicle._id.toString());
        if (item) {
          const dropAmount = item.initialPrice - newPrice;
          const dropPercent = (dropAmount / item.initialPrice) * 100;
          
          if (dropPercent >= item.priceAlertThreshold) {
            console.log(`[ALERT TRIGGER] Price drop notification for user ${usr.email}: ${vehicle.make} ${vehicle.model} dropped by ${Math.round(dropPercent)}%! (Initial: $${item.initialPrice}, New: $${newPrice})`);
            // In a production app, we would send an email/sms. For this system, we log it and can track active triggers.
          }
        }
      });
    }

    res.json(updatedVehicle);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete vehicle listing
const deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (vehicle.seller.toString() !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to delete this vehicle listing' });
    }

    await vehicle.deleteOne();
    res.json({ message: 'Vehicle listing deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Toggle wishlist item
const toggleWishlist = async (req, res) => {
  const { vehicleId } = req.body;
  
  try {
    const user = await User.findById(req.user.id);
    const vehicle = await Vehicle.findById(vehicleId);
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }
    
    const itemIndex = user.wishlist.findIndex(item => item.vehicleId.toString() === vehicleId);
    
    if (itemIndex > -1) {
      // Remove from wishlist
      user.wishlist.splice(itemIndex, 1);
      await user.save();
      await user.populate('wishlist.vehicleId');
      res.json({ message: 'Removed from wishlist', wishlist: user.wishlist });
    } else {
      // Add to wishlist
      user.wishlist.push({
        vehicleId,
        initialPrice: vehicle.price,
        priceAlertThreshold: 5 // default 5% price drop alert trigger
      });
      await user.save();
      await user.populate('wishlist.vehicleId');
      res.json({ message: 'Added to wishlist', wishlist: user.wishlist });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Configure wishlist item notification threshold
const configureWishlistAlert = async (req, res) => {
  const { vehicleId, priceAlertThreshold } = req.body;
  
  try {
    const user = await User.findById(req.user.id);
    const item = user.wishlist.find(item => item.vehicleId.toString() === vehicleId);
    
    if (!item) {
      return res.status(404).json({ message: 'Vehicle not found in wishlist' });
    }
    
    item.priceAlertThreshold = Number(priceAlertThreshold);
    await user.save();
    await user.populate('wishlist.vehicleId');
    
    res.json({ message: 'Price drop notification alert threshold configured', wishlist: user.wishlist });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  toggleWishlist,
  configureWishlistAlert
};
