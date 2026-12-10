
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const devoteeRoutes = require('./routes/devoteeRoutes');
const donationRoutes = require('./routes/donationRoutes');
const donationTypeRoutes = require('./routes/donationTypeRoutes');

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// Test route
app.get('/', (req, res) => {
  res.send('Temple Management Backend is Running!');
});

// Authentication routes
app.use('/api/auth', authRoutes);
app.use('/api/devotees', devoteeRoutes); // Devotee routes
app.use('/api/donations', donationRoutes); //Donation routes
app.use('/api/donation-types', donationTypeRoutes);

// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
