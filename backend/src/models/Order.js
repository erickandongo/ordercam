const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  meal:      { type: mongoose.Schema.Types.ObjectId, ref: 'Meal', required: true },
  name:      { type: String, required: true },
  quantity:  { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true },
}, { _id: false });

const orderSchema = new mongoose.Schema(
  {
    customer:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    business:        { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
    items:           { type: [orderItemSchema], required: true },
    totalAmount:     { type: Number, required: true },
    status:          {
      type: String,
      enum: ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'],
      default: 'pending',
    },
    deliveryAddress: { type: String, default: '' },
    note:            { type: String, default: '' },
    paidAt:          { type: Date, default: null },
  },
  { timestamps: true },
);

orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ business: 1, status: 1 });

module.exports = mongoose.model('Order', orderSchema);
