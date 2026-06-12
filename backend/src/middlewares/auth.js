const { getAuth } = require('firebase-admin/auth');
const User = require('../models/User');

async function authenticate(req, res, next) {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Missing or invalid authorization token' },
    });
  }

  const token = header.split(' ')[1];

  try {
    const decoded = await getAuth().verifyIdToken(token);
    const user = await User.findOne({ firebaseUid: decoded.uid });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'No account found for this token' },
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        error: { code: 'ACCOUNT_BLOCKED', message: 'Your account has been suspended' },
      });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      error: { code: 'INVALID_TOKEN', message: 'Token is expired or invalid' },
    });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'You do not have permission to perform this action' },
      });
    }
    next();
  };
}

module.exports = { authenticate, requireRole };
