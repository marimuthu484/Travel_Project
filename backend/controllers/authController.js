// Authentication controller
const User = require('../models/User');
const Driver = require('../models/Driver');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const emailService = require('../utils/emailService');

// Generate JWT token
const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// User registration
exports.registerUser = async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password,
      phone,
      role: 'user'
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id, user.role);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Driver registration
exports.registerDriver = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, phone, licenseNumber, vehicleType, vehicleNumber, vehicleModel } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Check if driver license already exists
    const existingDriver = await Driver.findOne({ licenseNumber });
    if (existingDriver) {
      return res.status(400).json({ message: 'License number already registered' });
    }

    // Create user account
    const user = new User({
      name,
      email,
      password,
      phone,
      role: 'driver'
    });

    await user.save();

    // Create driver profile
    const driver = new Driver({
      user: user._id,
      licenseNumber,
      vehicleType,
      vehicleNumber,
      vehicleModel
    });

    await driver.save();

    // Send email notification to admin
    await emailService.notifyAdminNewDriver({
      driverName: name,
      email,
      licenseNumber,
      vehicleType
    });

    res.status(201).json({
      message: 'Driver registration submitted for approval',
      driverId: driver._id
    });
  } catch (error) {
    console.error('Driver registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check driver approval status
    if (user.role === 'driver') {
      const driver = await Driver.findOne({ user: user._id });
      if (!driver || !driver.isApproved) {
        return res.status(403).json({ message: 'Driver account pending approval' });
      }
    }

    // Generate token
    const token = generateToken(user._id, user.role);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin login with fixed credentials
exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check fixed admin credentials
    if (email === 'admin' && password === 'admin@123') {
      // Check if admin user exists in database
      let adminUser = await User.findOne({ email: 'admin@admin.com', role: 'admin' });
      
      if (!adminUser) {
        // Create admin user if doesn't exist
        adminUser = new User({
          name: 'Administrator',
          email: 'admin@admin.com',
          password: 'admin@123',
          phone: '0000000000',
          role: 'admin',
          isActive: true
        });
        await adminUser.save();
      }

      const token = generateToken(adminUser._id, 'admin');

      return res.json({
        message: 'Admin login successful',
        token,
        user: {
          id: adminUser._id,
          name: adminUser.name,
          email: adminUser.email,
          role: 'admin'
        }
      });
    }

    res.status(401).json({ message: 'Invalid admin credentials' });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get current user info
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive
      }
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
