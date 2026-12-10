
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const connectDB = require('../config/db');
const Admin = require('../models/Admin');

const createAdmin = async () => {
  try {
    const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!username || !password) {
      throw new Error('ADMIN_USERNAME or ADMIN_PASSWORD is missing in .env');
    }

    if (password.length < 12) {
      throw new Error('Admin password must be at least 12 characters long');
    }

    await connectDB();

    const existingAdmin = await Admin.findOne();

    if (existingAdmin) {
      console.log('An Admin account already exists. No new account created.');
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await Admin.create({
      username,
      password: hashedPassword,
      role: 'admin'
    });

    console.log('Admin account created successfully!');
    console.log('Username:', username);
    console.log('Password saved securely as a hash.');
  } catch (error) {
    console.error('Admin setup failed:', error.message);
  } finally {
    await mongoose.connection.close();
  }
};

createAdmin();
