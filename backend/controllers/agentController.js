const Vehicle = require('../models/Vehicle');

// Simple CSV Parser Utility
const parseCSV = (csvText) => {
  const lines = csvText.split(/\r?\n/).filter(line => line.trim() !== '');
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
  const results = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = [];
    let currentVal = '';
    let inQuotes = false;
    const line = lines[i];
    
    // Parse individual CSV cell matching quotes and commas
    for (let charIdx = 0; charIdx < line.length; charIdx++) {
      const char = line[charIdx];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(currentVal.trim().replace(/^["']|["']$/g, ''));
        currentVal = '';
      } else {
        currentVal += char;
      }
    }
    values.push(currentVal.trim().replace(/^["']|["']$/g, ''));
    
    // Skip mismatching rows
    if (values.length !== headers.length) continue;
    
    const obj = {};
    headers.forEach((header, idx) => {
      obj[header] = values[idx];
    });
    results.push(obj);
  }
  
  return results;
};

const bulkUploadInventory = async (req, res) => {
  const { fileContent, fileType } = req.body;
  
  if (!fileContent) {
    return res.status(400).json({ message: 'No file content provided' });
  }
  
  try {
    let rawItems = [];
    
    if (fileType === 'json' || fileType === 'application/json') {
      rawItems = typeof fileContent === 'string' ? JSON.parse(fileContent) : fileContent;
    } else if (fileType === 'csv' || fileType === 'text/csv' || fileContent.trim().startsWith('title,') || fileContent.trim().startsWith('"title"')) {
      rawItems = parseCSV(fileContent);
    } else {
      return res.status(400).json({ message: 'Unsupported file type. Please provide JSON or CSV format.' });
    }
    
    if (!Array.isArray(rawItems)) {
      rawItems = [rawItems];
    }
    
    const vehiclesToCreate = rawItems.map(item => {
      return {
        seller: req.user.id,
        title: item.title || `${item.year || ''} ${item.make || ''} ${item.model || ''}`.trim() || 'Untitled Vehicle',
        make: item.make || 'Unknown',
        model: item.model || 'Unknown',
        year: Number(item.year) || new Date().getFullYear(),
        price: Number(item.price) || 0,
        mileage: Number(item.mileage) || 0,
        bodyType: item.bodyType || 'Sedan',
        transmission: item.transmission || 'Automatic',
        fuelType: item.fuelType || 'Gasoline',
        exteriorColor: item.exteriorColor || 'Black',
        interiorColor: item.interiorColor || 'Black',
        engine: item.engine || '',
        drivetrain: item.drivetrain || 'FWD',
        features: item.features ? (typeof item.features === 'string' ? item.features.split(';').map(f => f.trim()) : item.features) : [],
        specs: {
          horsepower: Number(item.specs_horsepower || item.horsepower) || 0,
          torque: Number(item.specs_torque || item.torque) || 0,
          fuelEconomyCity: Number(item.specs_fuelEconomyCity || item.fuelEconomyCity) || 0,
          fuelEconomyHighway: Number(item.specs_fuelEconomyHighway || item.fuelEconomyHighway) || 0,
          safetyRating: item.specs_safetyRating || item.safetyRating || 'N/A',
          dimensions: item.specs_dimensions || item.dimensions || '',
          cargoVolume: item.specs_cargoVolume || item.cargoVolume || ''
        },
        images: item.images ? (typeof item.images === 'string' ? item.images.split(';').map(im => im.trim()) : item.images) : [
          'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600'
        ],
        status: 'Active'
      };
    });
    
    if (vehiclesToCreate.length === 0) {
      return res.status(400).json({ message: 'No valid vehicles could be parsed' });
    }
    
    const createdVehicles = await Vehicle.insertMany(vehiclesToCreate);
    
    res.status(201).json({
      message: `Successfully uploaded ${createdVehicles.length} vehicles to your inventory!`,
      count: createdVehicles.length,
      vehicles: createdVehicles
    });
  } catch (err) {
    console.error('Bulk inventory loader error:', err);
    res.status(500).json({ message: `Bulk loading failed: ${err.message}` });
  }
};

module.exports = {
  bulkUploadInventory
};
