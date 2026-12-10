
const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false
    },

    role: {
      type: String,
      default: 'admin',
      enum: ['admin']
    }
  },
  {
    timestamps: true
  }
);

const Admin = mongoose.model('Admin', adminSchema);

module.exports = Admin;
