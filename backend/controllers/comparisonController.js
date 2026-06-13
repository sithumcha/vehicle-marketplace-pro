const Vehicle = require('../models/Vehicle');

const getComparisonSpecs = async (req, res) => {
  const { ids } = req.query; // IDs comma-separated (e.g. ?ids=id1,id2)
  
  if (!ids) {
    return res.status(400).json({ message: 'At least one vehicle ID must be specified for comparison' });
  }
  
  try {
    const idsArray = ids.split(',').map(id => id.trim());
    const vehicles = await Vehicle.find({ _id: { $in: idsArray } })
      .populate('seller', 'name email storefrontConfig.dealershipName');
      
    if (vehicles.length === 0) {
      return res.status(404).json({ message: 'No matching vehicles found for the specified IDs' });
    }
    
    // Specifications alignment comparison matrix
    const specFields = [
      { key: 'price', label: 'Price', type: 'currency' },
      { key: 'year', label: 'Year', type: 'number' },
      { key: 'mileage', label: 'Mileage', type: 'number' },
      { key: 'bodyType', label: 'Body Type', type: 'string' },
      { key: 'transmission', label: 'Transmission', type: 'string' },
      { key: 'fuelType', label: 'Fuel Type', type: 'string' },
      { key: 'drivetrain', label: 'Drivetrain', type: 'string' },
      { key: 'engine', label: 'Engine', type: 'string' },
      { key: 'specs.horsepower', label: 'Horsepower', type: 'number', nested: true },
      { key: 'specs.torque', label: 'Torque', type: 'number', nested: true },
      { key: 'specs.fuelEconomyCity', label: 'City Fuel Economy', type: 'fuel', nested: true },
      { key: 'specs.fuelEconomyHighway', label: 'Highway Fuel Economy', type: 'fuel', nested: true },
      { key: 'specs.safetyRating', label: 'Safety Rating', type: 'string', nested: true },
      { key: 'specs.dimensions', label: 'Dimensions', type: 'string', nested: true },
      { key: 'specs.cargoVolume', label: 'Cargo Volume', type: 'string', nested: true }
    ];
    
    const matrix = specFields.map(field => {
      const row = {
        label: field.label,
        key: field.key,
        values: vehicles.map(vehicle => {
          if (field.nested) {
            const parts = field.key.split('.');
            return vehicle[parts[0]]?.[parts[1]] ?? 'N/A';
          }
          return vehicle[field.key] ?? 'N/A';
        })
      };
      
      // Determine if there is a difference across all cars for this spec row
      const uniqueValues = new Set(row.values.map(val => String(val).toLowerCase()));
      row.hasDifference = uniqueValues.size > 1;
      
      return row;
    });
    
    // Create comparison mapping for features
    // Get distinct list of all features across all selected cars
    const allFeaturesSet = new Set();
    vehicles.forEach(vehicle => {
      if (vehicle.features) {
        vehicle.features.forEach(f => allFeaturesSet.add(f));
      }
    });
    const allFeatures = Array.from(allFeaturesSet);
    
    const featuresMatrix = allFeatures.map(feature => {
      const values = vehicles.map(vehicle => vehicle.features?.includes(feature) || false);
      const uniqueValues = new Set(values);
      const hasDifference = uniqueValues.size > 1;
      
      return {
        feature,
        values,
        hasDifference
      };
    });
    
    res.json({
      vehicles: vehicles.map(v => ({
        _id: v._id,
        title: v.title,
        make: v.make,
        model: v.model,
        year: v.year,
        price: v.price,
        image: v.images?.[0] || 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600',
        dealer: v.seller?.storefrontConfig?.dealershipName || v.seller?.name || 'Dealer'
      })),
      matrix,
      featuresMatrix
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getComparisonSpecs
};
