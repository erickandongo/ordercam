const User     = require('../models/User');
const Business = require('../models/Business');
const Order    = require('../models/Order');

async function listUsers(req, res, next) {
  try {
    const { search, role, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) filter.$or = [
      { firstName: new RegExp(search, 'i') },
      { lastName:  new RegExp(search, 'i') },
      { email:     new RegExp(search, 'i') },
    ];
    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(filter).select('-fcmTokens').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);
    res.json({ success: true, data: users, pagination: { page: Number(page), limit: Number(limit), total } });
  } catch (err) { next(err); }
}

async function blockUser(req, res, next) {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: req.body.isBlocked ?? true },
      { new: true },
    );
    if (!user) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
}

async function deleteUser(req, res, next) {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (err) { next(err); }
}

async function listBusinesses(req, res, next) {
  try {
    const { approved } = req.query;
    const filter = {};
    if (approved === 'true')  filter.isApproved = true;
    if (approved === 'false') filter.isApproved = false;
    const businesses = await Business.find(filter)
      .populate('owner', 'firstName lastName email')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: businesses });
  } catch (err) { next(err); }
}

async function approveBusiness(req, res, next) {
  try {
    const business = await Business.findByIdAndUpdate(
      req.params.id,
      { isApproved: req.body.isApproved ?? true },
      { new: true },
    );
    if (!business) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
    res.json({ success: true, data: business });
  } catch (err) { next(err); }
}

async function getAnalytics(req, res, next) {
  try {
    const [
      totalUsers, totalBusinesses, pendingBusinesses,
      orderStats, revenueAgg,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Business.countDocuments({ isApproved: true }),
      Business.countDocuments({ isApproved: false }),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: { status: 'delivered' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
    ]);
    const statusMap = Object.fromEntries(orderStats.map(o => [o._id, o.count]));
    res.json({
      success: true,
      data: {
        totalUsers,
        totalBusinesses,
        pendingBusinesses,
        totalOrders: orderStats.reduce((s, o) => s + o.count, 0),
        pendingOrders: statusMap['pending'] ?? 0,
        totalRevenue: revenueAgg[0]?.total ?? 0,
      },
    });
  } catch (err) { next(err); }
}

module.exports = { listUsers, blockUser, deleteUser, listBusinesses, approveBusiness, getAnalytics };
