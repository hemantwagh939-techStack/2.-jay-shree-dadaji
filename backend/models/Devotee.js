
const mongoose = require('mongoose');

const devoteeSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Devotee name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      unique: true,
      trim: true,
      match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit mobile number']
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      maxlength: [254, 'Email address is too long'],
      match: [
        /^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please enter a valid email address'
      ]
    },

    address: {
      type: String,
      trim: true,
      default: ''
    },

    photo: {
      type: String,
      default: ''
    },

    // Additional devotee information
    gender: {
      type: String,
      enum: ['पुरुष', 'स्त्री', 'इतर', ''],
      default: ''
    },

    city: {
      type: String,
      trim: true,
      default: ''
    },

    taluka: {
      type: String,
      trim: true,
      default: ''
    },

    district: {
      type: String,
      trim: true,
      default: ''
    },

    state: {
      type: String,
      trim: true,
      default: ''
    },

    type: {
      type: String,
      enum: [
        'नियमित भक्त',
        'आजीवन भक्त',
        'सेवक भक्त',
        'देणगीदार',
        'विशेष भक्त',
        ''
      ],
      default: ''
    },

    membership: {
      type: String,
      enum: [
        'मासिक',
        'त्रैमासिक',
        'वार्षिक',
        'आजीवन',
        'विशेष',
        ''
      ],
      default: ''
    }
  },
  {
    timestamps: true
  }
);

const Devotee = mongoose.model('Devotee', devoteeSchema);

module.exports = Devotee;
