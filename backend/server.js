
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const devoteeRoutes = require('./routes/devoteeRoutes');
const donationRoutes = require('./routes/donationRoutes');
const donationTypeRoutes = require('./routes/donationTypeRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const expenseCategoryRoutes = require('./routes/expenseCategoryRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes')
const reportRoutes = require('./routes/reportRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const templeSettingsRoutes = require('./routes/templeSettingsRoutes');

const app = express();

// Middleware
const allowedOrigins = [
  'http://localhost:3000',
  'https://jay-shree-dadaji-fbpe.vercel.app'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(express.json({ limit: '3mb' }));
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
app.use('/api/payments', paymentRoutes);
app.use('/api/expense-categories', expenseCategoryRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/settings/temple', templeSettingsRoutes);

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
