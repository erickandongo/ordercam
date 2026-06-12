const router = require('express').Router();
const { authenticate, requireRole } = require('../middlewares/auth');
const {
  initiatePayment, getPayment, getByOrder,
  getBusinessPayments, confirmPayment, webhook,
} = require('../controllers/payment.controller');

router.post('/webhook',              webhook);
router.post('/',                     authenticate, requireRole('customer'), initiatePayment);
router.get('/business',              authenticate, requireRole('business'), getBusinessPayments);
router.get('/order/:orderId',        authenticate, getByOrder);
router.get('/:id',                   authenticate, getPayment);
router.put('/:id/confirm',           authenticate, requireRole('business'), confirmPayment);

module.exports = router;
