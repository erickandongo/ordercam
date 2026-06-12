const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    firebaseUid:    { type: String, required: true, unique: true },
    firstName:      { type: String, required: true, maxlength: 50 },
    lastName:       { type: String, required: true, maxlength: 50 },
    email:          { type: String, required: true, unique: true, lowercase: true },
    phoneNumber:    { type: String, default: '' },
    role:           { type: String, enum: ['customer', 'business', 'admin'], default: 'customer' },
    profilePicture: { type: String, default: null },
    preferredLang:  { type: String, enum: ['fr', 'en'], default: 'fr' },
    fcmTokens:      { type: [String], default: [] },
    isBlocked:      { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, isBlocked: 1 });

module.exports = mongoose.model('User', userSchema);
