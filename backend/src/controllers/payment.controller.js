const Payment = require('../models/Payment');
const Order   = require('../models/Order');
const Business = require('../models/Business');

async function initiatePayment(req, res, next) {
  try {
    const { orderId, method, phone } = req.body;

    if (!orderId || !method || !phone) {
      return res.status(400).json({ success: false, error: { code: 'MISSING_FIELDS', message: 'orderId, method and phone are required' } });
    }

    const order = await Order.findOne({ _id: orderId, customer: req.user._id });
    if (!order) {
      return res.status(404).json({ success: false, error: { code: 'ORDER_NOT_FOUND' } });
    }
    if (order.status === 'cancelled') {
      return res.status(400).json({ success: false, error: { code: 'ORDER_CANCELLED' } });
    }

    // Return existing payment if one already exists for this order
    const existing = await Payment.findOne({ order: orderId });
    if (existing) {
      return res.json({ success: true, data: existing });
    }

    // In production: call MTN MoMo or Orange Money API here and get transactionId
    const payment = await Payment.create({
      order: orderId,
      customer: req.user._id,
      business: order.business,
      amount: order.totalAmount,
      method,
      phone,
      status: 'processing',
    });

    res.status(201).json({ success: true, data: payment });
  } catch (err) {
    next(err);
  }
}

async function getPayment(req, res, next) {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('business', 'name');

    if (!payment) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
    }

    const isCustomer = payment.customer.toString() === req.user._id.toString();
    const myBusiness = req.user.role === 'business'
      ? await Business.findOne({ owner: req.user._id })
      : null;
    const isOwner = myBusiness && payment.business._id.toString() === myBusiness._id.toString();

    if (!isCustomer && !isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: { code: 'FORBIDDEN' } });
    }

    res.json({ success: true, data: payment });
  } catch (err) {
    next(err);
  }
}

async function getByOrder(req, res, next) {
  try {
    const payment = await Payment.findOne({ order: req.params.orderId });
    if (!payment) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
    }

    const isCustomer = payment.customer.toString() === req.user._id.toString();
    const myBusiness = req.user.role === 'business'
      ? await Business.findOne({ owner: req.user._id })
      : null;
    const isOwner = myBusiness && payment.business.toString() === myBusiness._id.toString();

    if (!isCustomer && !isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: { code: 'FORBIDDEN' } });
    }

    res.json({ success: true, data: payment });
  } catch (err) {
    next(err);
  }
}

async function getBusinessPayments(req, res, next) {
  try {
    const myBusiness = await Business.findOne({ owner: req.user._id });
    if (!myBusiness) {
      return res.status(403).json({ success: false, error: { code: 'NO_BUSINESS' } });
    }

    const payments = await Payment.find({ business: myBusiness._id })
      .populate('customer', 'firstName lastName phoneNumber')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: payments });
  } catch (err) {
    next(err);
  }
}

async function confirmPayment(req, res, next) {
  try {
    const myBusiness = await Business.findOne({ owner: req.user._id });
    if (!myBusiness) {
      return res.status(403).json({ success: false, error: { code: 'NO_BUSINESS' } });
    }

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
    }
    if (payment.business.toString() !== myBusiness._id.toString()) {
      return res.status(403).json({ success: false, error: { code: 'FORBIDDEN' } });
    }
    if (payment.status === 'paid') {
      return res.json({ success: true, data: payment });
    }

    payment.status = 'paid';
    payment.paidAt = new Date();
    await payment.save();

    await Order.findByIdAndUpdate(payment.order, { paidAt: new Date() });

    res.json({ success: true, data: payment });
  } catch (err) {
    next(err);
  }
}

async function webhook(req, res) {
  // Placeholder for real payment provider webhook
  res.json({ received: true });
}

module.exports = { initiatePayment, getPayment, getByOrder, getBusinessPayments, confirmPayment, webhook };
