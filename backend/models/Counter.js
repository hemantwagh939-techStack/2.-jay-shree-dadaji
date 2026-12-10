
const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema(
  {
    year: {
      type: Number,
      required: true
    },

    sequence: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// One counter document per year
counterSchema.index({ year: 1 }, { unique: true });

const Counter = mongoose.model('Counter', counterSchema);

module.exports = Counter;
