const Order = require('../models/Order');
const Meal = require('../models/Meal');
const Business = require('../models/Business');

const STATUS_FLOW = ['pending', 'confirmed', 'preparing', 'ready', 'delivered'];

async function createOrder(req, res, next) {
  try {
    const { businessId, items, deliveryAddress = '', note = '' } = req.body;

    if (!businessId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: { code: 'INVALID_INPUT', message: 'businessId and items are required' } });
    }

    const business = await Business.findById(businessId);
    if (!business || !business.isApproved) {
      return res.status(404).json({ success: false, error: { code: 'BUSINESS_NOT_FOUND' } });
    }

    const mealIds = items.map(i => i.mealId);
    const meals = await Meal.find({ _id: { $in: mealIds }, business: businessId, isAvailable: true });

    if (meals.length !== mealIds.length) {
      return res.status(400).json({ success: false, error: { code: 'INVALID_MEAL', message: 'One or more meals are unavailable' } });
    }

    const mealMap = new Map(meals.map(m => [m._id.toString(), m]));
    const orderItems = items.map(i => {
      const meal = mealMap.get(i.mealId);
      return { meal: meal._id, name: meal.name, quantity: i.quantity, unitPrice: meal.price };
    });

    const totalAmount = orderItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

    const order = await Order.create({
      customer: req.user._id,
      business: businessId,
      items: orderItems,
      totalAmount,
      deliveryAddress,
      note,
    });

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate('business', 'name city category')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
}

async function getOrder(req, res, next) {
  try {
    const order = await Order.findById(req.params.id)
      .populate('business', 'name city category phone');

    if (!order) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
    }

    const isCustomer = order.customer.toString() === req.user._id.toString();
    const myBusiness = req.user.role === 'business'
      ? await Business.findOne({ owner: req.user._id })
      : null;
    const isOwner = myBusiness && order.business._id.toString() === myBusiness._id.toString();

    if (!isCustomer && !isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: { code: 'FORBIDDEN' } });
    }

    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

async function cancelOrder(req, res, next) {
  try {
    const order = await Order.findOne({ _id: req.params.id, customer: req.user._id });
    if (!order) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
    }
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ success: false, error: { code: 'CANNOT_CANCEL', message: 'Order cannot be cancelled at this stage' } });
    }
    order.status = 'cancelled';
    await order.save();
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

async function getBusinessOrders(req, res, next) {
  try {
    const myBusiness = await Business.findOne({ owner: req.user._id });
    if (!myBusiness) {
      return res.status(403).json({ success: false, error: { code: 'NO_BUSINESS' } });
    }
    const orders = await Order.find({ business: myBusiness._id })
      .populate('customer', 'firstName lastName phoneNumber')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const myBusiness = await Business.findOne({ owner: req.user._id });
    if (!myBusiness) {
      return res.status(403).json({ success: false, error: { code: 'NO_BUSINESS' } });
    }

    const order = await Order.findOne({ _id: req.params.id, business: myBusiness._id });
    if (!order) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
    }

    const { status } = req.body;
    const currentIdx = STATUS_FLOW.indexOf(order.status);
    const newIdx = STATUS_FLOW.indexOf(status);

    if (newIdx === -1 || (status !== 'cancelled' && newIdx <= currentIdx)) {
      return res.status(400).json({ success: false, error: { code: 'INVALID_STATUS', message: 'Invalid status transition' } });
    }

    order.status = status;
    await order.save();
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

module.exports = { createOrder, getMyOrders, getOrder, cancelOrder, getBusinessOrders, updateOrderStatus };
