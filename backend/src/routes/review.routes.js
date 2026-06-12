const router = require('express').Router();
const { authenticate } = require('../middlewares/auth');
const { createReview, listReviews, deleteReview, getMyReview } = require('../controllers/review.controller');

router.post('/',                          authenticate, createReview);
router.get('/business/:businessId',       listReviews);
router.get('/order/:orderId/mine',        authenticate, getMyReview);
router.delete('/:id',                     authenticate, deleteReview);

module.exports = router;
