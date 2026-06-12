const Review   = require('../models/Review');
const Order    = require('../models/Order');
const Business = require('../models/Business');

async function createReview(req, res, next) {
  try {
    const { orderId, rating, comment = '' } = req.body;

    if (!orderId || !rating) {
      return res.status(400).json({ success: false, error: { code: 'MISSING_FIELDS' } });
    }

    const order = await Order.findOne({ _id: orderId, customer: req.user._id, status: 'delivered' });
    if (!order) {
      return res.status(403).json({ success: false, error: { code: 'NOT_ELIGIBLE', message: 'Order must be delivered before you can leave a review' } });
    }

    const existing = await Review.findOne({ order: orderId });
    if (existing) {
      return res.status(409).json({ success: false, error: { code: 'ALREADY_REVIEWED' } });
    }

    const review = await Review.create({
      order: orderId,
      business: order.business,
      customer: req.user._id,
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment,
    });

    res.status(201).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
}

async function listReviews(req, res, next) {
  try {
    const reviews = await Review.find({ business: req.params.businessId })
      .populate('customer', 'firstName')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
}

async function deleteReview(req, res, next) {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });

    const isOwner = review.customer.toString() === req.user._id.toString();
    const myBusiness = req.user.role === 'business'
      ? await Business.findOne({ owner: req.user._id })
      : null;
    const isBizOwner = myBusiness && review.business.toString() === myBusiness._id.toString();

    if (!isOwner && !isBizOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: { code: 'FORBIDDEN' } });
    }

    await review.deleteOne();
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    next(err);
  }
}

async function getMyReview(req, res, next) {
  try {
    const review = await Review.findOne({ order: req.params.orderId, customer: req.user._id });
    if (!review) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
    res.json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
}

module.exports = { createReview, listReviews, deleteReview, getMyReview };
