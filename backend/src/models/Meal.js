const mongoose = require('mongoose');

const mealSchema = new mongoose.Schema(
  {
    business:    { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
    name:        { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    price:       { type: Number, required: true, min: 0 },
    currency:    { type: String, default: 'XAF' },
    category:    { type: String, default: '' },
    image:       { type: String, default: null },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true },
);

mealSchema.index({ business: 1, isAvailable: 1 });

module.exports = mongoose.model('Meal', mealSchema);
