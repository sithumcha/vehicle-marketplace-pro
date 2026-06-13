require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const connectDB = require('./config/db');

// Route imports
const authRoutes = require('./routes/authRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const agentRoutes = require('./routes/agentRoutes');
const reviewRoutes = require('./routes/reviewRoutes');

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});
const PORT = process.env.PORT || 5000;

// Enable CORS and parsing middleware
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Attach routers
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/reviews', reviewRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: err.message || 'An internal server error occurred',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// Autoseeding functionality
const seedDatabase = async () => {
  const User = require('./models/User');
  const Vehicle = require('./models/Vehicle');
  const Analytics = require('./models/Analytics');

  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already seeded. Skipping initial data seed.');
      return;
    }

    console.log('Seeding initial marketplace data...');

    // 1. Create a Default User and a Premium Dealer
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@marketplace.com',
      password: 'password123',
      role: 'Admin'
    });

    const user = await User.create({
      name: 'John Doe',
      email: 'client@marketplace.com',
      password: 'password123',
      role: 'Client'
    });

    const dealer = await User.create({
      name: 'Apex Motors',
      email: 'agent@marketplace.com',
      password: 'password123',
      role: 'Agent',
      storefrontConfig: {
        dealershipName: 'Apex Premium Agency',
        tagline: 'Precision Engineering & Extraordinary Driving Experiences',
        logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150',
        bannerUrl: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=1200',
        businessHours: 'Mon-Sat: 9AM - 7PM, Sun: Closed',
        aboutText: 'Apex Premium Agency is the leading provider of exotic, electric, and high-performance vehicles. Every automobile in our selection is vetted to deliver peak driving pleasure.',
        contactNumber: '+1 (555) 123-4567',
        address: '100 Speedway Blvd, Las Vegas, NV 89115'
      }
    });

    console.log(`Demo accounts created: \n- Client: client@marketplace.com / password123\n- Agent: agent@marketplace.com / password123`);

    // 2. Create high-fidelity Vehicles
    const vehiclesData = [
      {
        seller: dealer._id,
        title: '2023 Tesla Model Y Long Range AWD',
        make: 'Tesla',
        model: 'Model Y',
        year: 2023,
        price: 43500,
        mileage: 12000,
        bodyType: 'SUV',
        transmission: 'Automatic',
        fuelType: 'Electric',
        exteriorColor: 'Solid Black',
        interiorColor: 'White',
        engine: 'Dual Motor Electric',
        drivetrain: 'AWD',
        features: ['Autopilot', 'Panoramic Roof', 'Heated Seats', 'Premium Audio', 'Tesla App Access', 'Supercharging Grid'],
        specs: {
          horsepower: 384,
          torque: 376,
          fuelEconomyCity: 127, // MPGe
          fuelEconomyHighway: 117,
          safetyRating: '5 Star NHTSA',
          dimensions: '187″ L x 76″ W x 64″ H',
          cargoVolume: '76.2 cu.ft.'
        },
        images: [
          'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=800',
          'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800'
        ],
        views: 342,
        clicks: 58,
        status: 'Active'
      },
      {
        seller: dealer._id,
        title: '2021 Porsche 911 Carrera S',
        make: 'Porsche',
        model: '911',
        year: 2021,
        price: 119900,
        mileage: 8500,
        bodyType: 'Coupe',
        transmission: 'Dual-Clutch',
        fuelType: 'Gasoline',
        exteriorColor: 'Guards Red',
        interiorColor: 'Black Leather',
        engine: '3.0L Twin-Turbo Flat-6',
        drivetrain: 'RWD',
        features: ['Sport Chrono Package', 'PASM Suspension', 'Bose Surround Sound', 'Apple CarPlay', 'Alcantara Headliner', 'LED Matrix Headlights'],
        specs: {
          horsepower: 443,
          torque: 390,
          fuelEconomyCity: 18,
          fuelEconomyHighway: 24,
          safetyRating: 'Not Rated',
          dimensions: '178″ L x 73″ W x 51″ H',
          cargoVolume: '4.6 cu.ft. (Frunk)'
        },
        images: [
          'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800',
          'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=800'
        ],
        views: 612,
        clicks: 124,
        status: 'Active'
      },
      {
        seller: dealer._id,
        title: '2022 BMW 330i M Sport',
        make: 'BMW',
        model: '3 Series',
        year: 2022,
        price: 36800,
        mileage: 24000,
        bodyType: 'Sedan',
        transmission: 'Automatic',
        fuelType: 'Gasoline',
        exteriorColor: 'Mineral White Metallic',
        interiorColor: 'Cognac SensaTec',
        engine: '2.0L TwinPower Turbo I4',
        drivetrain: 'RWD',
        features: ['M Sport Package', 'Live Cockpit Professional', 'Active Driving Assistant', 'Heated Steering Wheel', 'Sunroof', 'Ambient Lighting'],
        specs: {
          horsepower: 255,
          torque: 294,
          fuelEconomyCity: 26,
          fuelEconomyHighway: 36,
          safetyRating: '5 Star NHTSA',
          dimensions: '186″ L x 72″ W x 57″ H',
          cargoVolume: '17.0 cu.ft.'
        },
        images: [
          'https://images.unsplash.com/photo-1555219507-da3b142c6e3d?w=800',
          'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800'
        ],
        views: 211,
        clicks: 32,
        status: 'Active'
      },
      {
        seller: dealer._id,
        title: '2020 Toyota Camry XLE Hybrid',
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
        price: 24900,
        mileage: 41000,
        bodyType: 'Sedan',
        transmission: 'CVT',
        fuelType: 'Hybrid',
        exteriorColor: 'Galactic Aqua Mica',
        interiorColor: 'Gray Leather',
        engine: '2.5L 4-Cylinder Hybrid',
        drivetrain: 'FWD',
        features: ['Toyota Safety Sense 2.5', 'Blind Spot Monitor', 'Wireless Charging', 'Apple CarPlay/Android Auto', 'Smart Key System'],
        specs: {
          horsepower: 208,
          torque: 163,
          fuelEconomyCity: 44,
          fuelEconomyHighway: 47,
          safetyRating: '5 Star NHTSA',
          dimensions: '193″ L x 72″ W x 57″ H',
          cargoVolume: '15.1 cu.ft.'
        },
        images: [
          'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800',
          'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=800'
        ],
        views: 189,
        clicks: 19,
        status: 'Active'
      },
      {
        seller: dealer._id,
        title: '2023 Ford F-150 Lightning Lariat',
        make: 'Ford',
        model: 'F-150',
        year: 2023,
        price: 74500,
        mileage: 4200,
        bodyType: 'Truck',
        transmission: 'Automatic',
        fuelType: 'Electric',
        exteriorColor: 'Antimatter Blue Metallic',
        interiorColor: 'Black Leather',
        engine: 'Dual EMotor Extended Range',
        drivetrain: '4WD',
        features: ['Mega Power Frunk', 'Pro Power Onboard (9.6kW)', 'Ford Co-Pilot360 Active 2.0', '15.5" Sync 4A Touchscreen', 'Tailgate Step'],
        specs: {
          horsepower: 580,
          torque: 775,
          fuelEconomyCity: 78, // MPGe
          fuelEconomyHighway: 63,
          safetyRating: '5 Star NHTSA',
          dimensions: '233″ L x 80″ W x 77″ H',
          cargoVolume: '52.8 cu.ft. (Bed) + 14.1 cu.ft. (Frunk)'
        },
        images: [
          'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800',
          'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800'
        ],
        views: 456,
        clicks: 72,
        status: 'Active'
      }
    ];

    const seededVehicles = await Vehicle.insertMany(vehiclesData);
    console.log(`Successfully seeded ${seededVehicles.length} premium vehicles!`);

    // 3. Seed some historical Analytics over the last 90 days to populate charts
    const analyticRecords = [];
    const devices = ['desktop', 'mobile', 'tablet'];
    const eventTypes = ['impression', 'click', 'lead'];
    
    const now = new Date();
    
    seededVehicles.forEach((veh) => {
      // Loop over 90 days
      for (let day = 90; day > 0; day -= 3) {
        const timestamp = new Date(now.getTime() - day * 24 * 60 * 60 * 1000);
        
        // Setup random impressions (more common)
        const impressionsCount = Math.floor(Math.random() * 8) + 4;
        for (let i = 0; i < impressionsCount; i++) {
          analyticRecords.push({
            vehicleId: veh._id,
            agentId: dealer._id,
            eventType: 'impression',
            deviceType: devices[Math.floor(Math.random() * devices.length)],
            timestamp
          });
        }
        
        // Setup random clicks (medium common)
        const clicksCount = Math.floor(Math.random() * 3);
        for (let i = 0; i < clicksCount; i++) {
          analyticRecords.push({
            vehicleId: veh._id,
            agentId: dealer._id,
            eventType: 'click',
            deviceType: devices[Math.floor(Math.random() * devices.length)],
            timestamp
          });
          
          // Occasional lead/inquiry click
          if (Math.random() > 0.6) {
            analyticRecords.push({
              vehicleId: veh._id,
              agentId: dealer._id,
              eventType: 'lead',
              deviceType: devices[Math.floor(Math.random() * devices.length)],
              timestamp
            });
          }
        }
      }
    });

    await Analytics.insertMany(analyticRecords);
    console.log(`Seeded ${analyticRecords.length} historical traffic logs for graphs.`);
  } catch (err) {
    console.error('Seed database error:', err);
  }
};

// Start Server
const startServer = async () => {
  await connectDB();
  await seedDatabase();
  
  httpServer.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });

  // Socket.IO Logic
  const Message = require('./models/Message');
  const jwt = require('jsonwebtoken');

  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected to socket: ${socket.user.id}`);
    
    // Join a personal room to receive private messages
    socket.join(socket.user.id);

    // Join a conversation thread
    socket.on('joinChat', (otherUserId) => {
      const conversationId = Message.generateConversationId(socket.user.id, otherUserId);
      socket.join(conversationId);
    });

    // Handle sending a message
    socket.on('sendMessage', async (data) => {
      try {
        const { receiverId, content, vehicleId } = data;
        const conversationId = Message.generateConversationId(socket.user.id, receiverId);

        const newMessage = await Message.create({
          conversationId,
          sender: socket.user.id,
          receiver: receiverId,
          vehicleId: vehicleId || null,
          content
        });

        const populatedMessage = await newMessage.populate('sender', 'name');

        // Emit to the conversation room (for active chatters)
        io.to(conversationId).emit('receiveMessage', populatedMessage);
        
        // Emit to the receiver's personal room (for global notifications)
        io.to(receiverId).emit('newMessageNotification', populatedMessage);

      } catch (err) {
        console.error('Socket Send Message Error:', err);
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.id}`);
    });
  });
};

startServer();