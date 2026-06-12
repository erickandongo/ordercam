const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema(
  {
    owner:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name:          { type: String, required: true, trim: true },
    description:   { type: String, default: '' },
    category:      { type: String, required: true, trim: true },
    address:       { type: String, default: '' },
    city:          { type: String, required: true, trim: true },
    phone:         { type: String, default: '' },
    logo:          { type: String, default: null },
    coverImage:    { type: String, default: null },
    isApproved:    { type: Boolean, default: false },
    isOpen:        { type: Boolean, default: true },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews:  { type: Number, default: 0 },
  },
  { timestamps: true },
);

businessSchema.index({ city: 1, category: 1, isApproved: 1 });
businessSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Business', businessSchema);
