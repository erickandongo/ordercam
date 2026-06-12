const router = require('express').Router();

router.use('/auth',       require('./auth.routes'));
router.use('/businesses', require('./business.routes'));
router.use('/meals',      require('./meal.routes'));
router.use('/orders',     require('./order.routes'));
router.use('/payments',   require('./payment.routes'));
router.use('/reviews',    require('./review.routes'));
router.use('/admin',      require('./admin.routes'));

module.exports = router;
