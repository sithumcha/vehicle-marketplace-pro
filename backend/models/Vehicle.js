const mongoose = require('mongoose');

const SpecsSchema = new mongoose.Schema({
  horsepower: { type: Number, default: 0 },
  torque: { type: Number, default: 0 },
  fuelEconomyCity: { type: Number, default: 0 }, // in MPG
  fuelEconomyHighway: { type: Number, default: 0 }, // in MPG
  safetyRating: { type: String, default: 'N/A' },
  dimensions: { type: String, default: '' },
  cargoVolume: { type: String, default: '' }
}, { _id: false });

const VehicleSchema = new mongoose.Schema({
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  make: {
    type: String,
    required: [true, 'Make is required'],
    trim: true
  },
  model: {
    type: String,
    required: [true, 'Model is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Year is required']
  },
  price: {
    type: Number,
    required: [true, 'Price is required']
  },
  mileage: {
    type: Number,
    required: [true, 'Mileage is required']
  },
  bodyType: {
    type: String,
    required: [true, 'Body type is required'],
    enum: ['Sedan', 'SUV', 'Coupe', 'Convertible', 'Hatchback', 'Truck', 'Van', 'Wagon']
  },
  transmission: {
    type: String,
    required: [true, 'Transmission type is required'],
    enum: ['Automatic', 'Manual', 'CVT', 'Dual-Clutch']
  },
  fuelType: {
    type: String,
    required: [true, 'Fuel type is required'],
    enum: ['Gasoline', 'Diesel', 'Electric', 'Hybrid', 'Plug-in Hybrid']
  },
  exteriorColor: {
    type: String,
    required: [true, 'Exterior color is required']
  },
  interiorColor: {
    type: String,
    required: [true, 'Interior color is required']
  },
  engine: {
    type: String,
    default: ''
  },
  drivetrain: {
    type: String,
    enum: ['FWD', 'RWD', 'AWD', '4WD'],
    default: 'FWD'
  },
  features: [{
    type: String
  }],
  specs: {
    type: SpecsSchema,
    default: () => ({})
  },
  images: [{
    type: String
  }],
  status: {
    type: String,
    enum: ['Pending', 'Active', 'Expired'],
    default: 'Active'
  },
  views: {
    type: Number,
    default: 0
  },
  clicks: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Compound indexes for fast searching and facets
VehicleSchema.index({ make: 1, model: 1, year: -1 });
VehicleSchema.index({ price: 1 });
VehicleSchema.index({ status: 1 });
// Text index for fuzzy/intelligent search
VehicleSchema.index({ title: 'text', make: 'text', model: 'text', engine: 'text' });

module.exports = mongoose.model('Vehicle', VehicleSchema);
