const Business = require('../models/Business');

async function listBusinesses(req, res, next) {
  try {
    const { city, category, search, page = 1, limit = 20 } = req.query;
    const filter = { isApproved: true };

    if (city) filter.city = new RegExp(city, 'i');
    if (category && category !== 'All') filter.category = category;
    if (search) filter.name = new RegExp(search, 'i');

    const skip = (Number(page) - 1) * Number(limit);
    const [businesses, total] = await Promise.all([
      Business.find(filter)
        .sort({ averageRating: -1, createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Business.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: businesses,
      pagination: { page: Number(page), limit: Number(limit), total },
    });
  } catch (err) {
    next(err);
  }
}

async function getBusiness(req, res, next) {
  try {
    const business = await Business.findById(req.params.id);
    if (!business) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Business not found' } });
    }
    res.json({ success: true, data: business });
  } catch (err) {
    next(err);
  }
}

async function createBusiness(req, res, next) {
  try {
    const { name, description, category, address, city, phone } = req.body;
    const business = await Business.create({
      owner: req.user._id,
      name, description, category, address, city, phone,
      isApproved: false,
    });
    res.status(201).json({ success: true, data: business });
  } catch (err) {
    next(err);
  }
}

async function updateBusiness(req, res, next) {
  try {
    const business = await Business.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      req.body,
      { new: true, runValidators: true },
    );
    if (!business) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
    }
    res.json({ success: true, data: business });
  } catch (err) {
    next(err);
  }
}

async function toggleStatus(req, res, next) {
  try {
    const business = await Business.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { isOpen: req.body.isOpen },
      { new: true },
    );
    if (!business) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
    }
    res.json({ success: true, data: business });
  } catch (err) {
    next(err);
  }
}

async function getMyBusiness(req, res, next) {
  try {
    const business = await Business.findOne({ owner: req.user._id });
    if (!business) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
    }
    res.json({ success: true, data: business });
  } catch (err) {
    next(err);
  }
}

async function getMyStats(req, res, next) {
  try {
    const Order = require('../models/Order');
    const business = await Business.findOne({ owner: req.user._id });
    if (!business) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });

    const [orders, revenueAgg, topMeals] = await Promise.all([
      Order.aggregate([
        { $match: { business: business._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $match: { business: business._id, status: 'delivered' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([
        { $match: { business: business._id } },
        { $unwind: '$items' },
        { $group: { _id: '$items.name', count: { $sum: '$items.quantity' } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
    ]);

    const statusMap = Object.fromEntries(orders.map(o => [o._id, o.count]));
    res.json({
      success: true,
      data: {
        totalOrders:   orders.reduce((s, o) => s + o.count, 0),
        pendingOrders: statusMap['pending'] ?? 0,
        revenue:       revenueAgg[0]?.total ?? 0,
        topMeals:      topMeals.map(m => ({ name: m._id, count: m.count })),
        averageRating: business.averageRating,
        totalReviews:  business.totalReviews,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { listBusinesses, getBusiness, createBusiness, updateBusiness, toggleStatus, getMyBusiness, getMyStats };
