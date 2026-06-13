const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const WishlistItemSchema = new mongoose.Schema({
  vehicleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: true
  },
  initialPrice: {
    type: Number,
    required: true
  },
  priceAlertThreshold: {
    type: Number,
    default: 5 // percentage drop, e.g. 5%
  }
});

const StorefrontConfigSchema = new mongoose.Schema({
  dealershipName: { type: String, default: '' },
  tagline: { type: String, default: '' },
  logoUrl: { type: String, default: '' },
  bannerUrl: { type: String, default: '' },
  businessHours: { type: String, default: 'Mon-Fri: 9AM - 6PM, Sat: 10AM - 4PM, Sun: Closed' },
  aboutText: { type: String, default: '' },
  contactNumber: { type: String, default: '' },
  address: { type: String, default: '' },
  averageRating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 }
});

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    select: false
  },
  role: {
    type: String,
    enum: ['Client', 'Agent', 'Admin'],
    default: 'Client'
  },
  mfaSecret: {
    type: String,
    select: false
  },
  mfaEnabled: {
    type: Boolean,
    default: false
  },
  wishlist: [WishlistItemSchema],
  storefrontConfig: {
    type: StorefrontConfigSchema,
    default: () => ({})
  },
  savedSearches: [{
    name: { type: String, required: true },
    params: { type: Object, required: true },
    createdAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

// Hash password before saving
UserSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (err) {
    throw err;
  }
});

// Compare password method
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
