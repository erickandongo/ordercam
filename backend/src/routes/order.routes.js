const router = require('express').Router();
const { authenticate } = require('../middlewares/auth');
const { createOrder, getMyOrders, getOrder, cancelOrder, getBusinessOrders, updateOrderStatus } = require('../controllers/order.controller');
const { requireRole } = require('../middlewares/auth');

router.post('/',          authenticate, createOrder);
router.get('/my',         authenticate, getMyOrders);
router.get('/business',   authenticate, requireRole('business'), getBusinessOrders);
router.get('/:id',        authenticate, getOrder);
router.put('/:id/cancel', authenticate, cancelOrder);
router.put('/:id/status', authenticate, requireRole('business'), updateOrderStatus);

module.exports = router;
