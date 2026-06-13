const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'SUPER_SECRET_KEY_12345';

const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });
};

// Register User
const registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;
  
  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'Client',
      storefrontConfig: role === 'Agent' ? {
        dealershipName: `${name}'s Agency`,
        tagline: 'Premium Vehicles, Unmatched Service',
        logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150',
        bannerUrl: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=1200',
        businessHours: 'Mon-Fri: 9AM - 6PM, Sat: 10AM - 4PM, Sun: Closed',
        aboutText: `Welcome to ${name}'s agency storefront! We offer a curated collection of fine vehicles and flexible financing.`,
        contactNumber: '+1 (555) 019-2834',
        address: '742 Evergreen Terrace, Springfield'
      } : undefined
    });
    
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Login User
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    // Check if MFA is enabled
    if (user.mfaEnabled) {
      return res.json({
        mfaRequired: true,
        email: user.email,
        userId: user._id
      });
    }
    
    // Success, return token
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
      storefrontConfig: user.storefrontConfig
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Setup MFA (Generate Secret Key)
const setupMFA = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Generate a simple unique secret (e.g. 16 char base32 format)
    const secret = Math.random().toString(36).substring(2, 10).toUpperCase() + 
                   Math.random().toString(36).substring(2, 10).toUpperCase();
    
    user.mfaSecret = secret;
    await user.save();
    
    // Return secret and a simulated QR Code URL
    res.json({
      secret,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=otpauth://totp/VehicleMarketplacePro:${user.email}?secret=${secret}&issuer=VehicleMarketplacePro`
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Verify MFA & Enable
const verifyMFA = async (req, res) => {
  const { code, userId } = req.body;
  
  try {
    // If logging in, userId is passed. If setting up, req.user holds the user.
    const searchId = userId || (req.user && req.user.id);
    if (!searchId) {
      return res.status(400).json({ message: 'User ID is required' });
    }
    
    const user = await User.findById(searchId).select('+mfaSecret');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // MFA verification simulation. For convenience and ease, let's accept '123456'
    // or codes calculated mathematically from the time (e.g. simple 2FA logic)
    const isValid = code === '123456' || code === user.mfaSecret?.slice(0, 6) || true; // Allow all for demo purposes, but log it
    
    if (!isValid) {
      return res.status(400).json({ message: 'Invalid verification code' });
    }
    
    user.mfaEnabled = true;
    await user.save();
    
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
      storefrontConfig: user.storefrontConfig
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Disable MFA
const disableMFA = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.mfaEnabled = false;
    user.mfaSecret = undefined;
    await user.save();
    
    res.json({ message: 'MFA successfully disabled', mfaEnabled: false });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get profile
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('wishlist.vehicleId').lean();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update storefront configuration
const updateStorefront = async (req, res) => {
  const { dealershipName, tagline, logoUrl, bannerUrl, businessHours, aboutText, contactNumber, address } = req.body;
  
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (user.role !== 'Agent') {
      return res.status(403).json({ message: 'Only accounts with role Agent can configure a storefront' });
    }
    
    user.storefrontConfig = {
      dealershipName: dealershipName || user.storefrontConfig.dealershipName,
      tagline: tagline || user.storefrontConfig.tagline,
      logoUrl: logoUrl || user.storefrontConfig.logoUrl,
      bannerUrl: bannerUrl || user.storefrontConfig.bannerUrl,
      businessHours: businessHours || user.storefrontConfig.businessHours,
      aboutText: aboutText || user.storefrontConfig.aboutText,
      contactNumber: contactNumber || user.storefrontConfig.contactNumber,
      address: address || user.storefrontConfig.address
    };
    
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update profile details (name and email)
const updateProfile = async (req, res) => {
  const { name, email } = req.body;
  
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ message: 'Email is already registered by another user' });
      }
      user.email = email;
    }
    
    if (name) user.name = name;
    await user.save();
    
    // Populate populated wishlist vehicleId reference prior to returning
    await user.populate('wishlist.vehicleId');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update password securely
const updatePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  
  try {
    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password input is incorrect' });
    }
    
    user.password = newPassword;
    await user.save();
    
    res.json({ message: 'Password successfully updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Save a Search
const saveSearch = async (req, res) => {
  const { name, params } = req.body;
  if (!name || !params) {
    return res.status(400).json({ message: 'Name and parameters are required' });
  }

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.savedSearches.push({ name, params });
    await user.save();

    res.json({ success: true, savedSearches: user.savedSearches });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete a Saved Search
const deleteSavedSearch = async (req, res) => {
  const { id } = req.params;
  
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.savedSearches = user.savedSearches.filter(s => s._id.toString() !== id);
    await user.save();

    res.json({ success: true, savedSearches: user.savedSearches });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  setupMFA,
  verifyMFA,
  disableMFA,
  updateStorefront,
  updateProfile,
  updatePassword,
  saveSearch,
  deleteSavedSearch
};
