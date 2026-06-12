const { getAuth } = require('firebase-admin/auth');
const User = require('../models/User');

async function register(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED' } });
    }

    let decoded;
    try {
      decoded = await getAuth().verifyIdToken(header.split(' ')[1]);
    } catch {
      return res.status(401).json({ success: false, error: { code: 'INVALID_TOKEN' } });
    }

    const { uid, email } = decoded;
    const { firstName, lastName, phoneNumber = '', preferredLang = 'fr', role = 'customer' } = req.body;
    const safeRole = ['customer', 'business'].includes(role) ? role : 'customer';

    const existing = await User.findOne({ firebaseUid: uid });
    if (existing) {
      const roleExplicitlySent = Object.prototype.hasOwnProperty.call(req.body, 'role');
      if (roleExplicitlySent && existing.role !== 'admin' && existing.role !== safeRole) {
        existing.role = safeRole;
        await existing.save();
      }
      return res.status(200).json({ success: true, data: existing });
    }

    const user = await User.create({
      firebaseUid: uid,
      email: email ?? '',
      firstName: firstName || 'User',
      lastName: lastName || '',
      phoneNumber,
      preferredLang,
      role: safeRole,
    });

    return res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res) {
  res.json({ success: true, data: req.user });
}

async function updateMe(req, res, next) {
  try {
    const { firstName, lastName, phoneNumber, preferredLang, profilePicture } = req.body;
    const update = {};
    if (firstName !== undefined) update.firstName = firstName;
    if (lastName !== undefined) update.lastName = lastName;
    if (phoneNumber !== undefined) update.phoneNumber = phoneNumber;
    if (preferredLang !== undefined) update.preferredLang = preferredLang;
    if (profilePicture !== undefined) update.profilePicture = profilePicture;

    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true, runValidators: true });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    await getAuth().revokeRefreshTokens(req.user.firebaseUid);
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, getMe, updateMe, logout };
