const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    order:         { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    customer:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    business:      { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
    amount:        { type: Number, required: true },
    method:        { type: String, enum: ['mtn_momo', 'orange_money'], required: true },
    phone:         { type: String, required: true },
    status:        { type: String, enum: ['processing', 'paid', 'failed'], default: 'processing' },
    transactionId: { type: String, default: null },
    paidAt:        { type: Date, default: null },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Payment', paymentSchema);
