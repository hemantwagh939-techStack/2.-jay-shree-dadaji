
const mongoose = require('mongoose');

const donationTypeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Donation type name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Name must contain at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },

    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Description cannot exceed 300 characters']
    },

    active: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const DonationType = mongoose.model('DonationType', donationTypeSchema);

module.exports = DonationType;
