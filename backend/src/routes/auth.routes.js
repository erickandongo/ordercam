const router = require('express').Router();
const { authenticate } = require('../middlewares/auth');
const { register, getMe, updateMe, logout } = require('../controllers/auth.controller');

router.post('/register', register);
router.get('/me',        authenticate, getMe);
router.put('/me',        authenticate, updateMe);
router.post('/logout',   authenticate, logout);

module.exports = router;
