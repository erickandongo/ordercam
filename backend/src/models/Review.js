const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    order:    { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    business: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating:   { type: Number, min: 1, max: 5, required: true },
    comment:  { type: String, maxlength: 500, default: '' },
  },
  { timestamps: true },
);

reviewSchema.post('save', async function () {
  const Business = require('./Business');
  const Review = mongoose.model('Review');
  const agg = await Review.aggregate([
    { $match: { business: this.business } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  if (agg[0]) {
    await Business.findByIdAndUpdate(this.business, {
      averageRating: Math.round(agg[0].avg * 10) / 10,
      totalReviews:  agg[0].count,
    });
  }
});

module.exports = mongoose.model('Review', reviewSchema);
