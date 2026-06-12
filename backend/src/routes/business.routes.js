const router = require('express').Router();
const { authenticate, requireRole } = require('../middlewares/auth');
const {
  listBusinesses, getBusiness, createBusiness, updateBusiness, toggleStatus, getMyBusiness, getMyStats,
} = require('../controllers/business.controller');

router.get('/',           listBusinesses);
router.post('/',          authenticate, requireRole('business'), createBusiness);
router.get('/mine',       authenticate, requireRole('business'), getMyBusiness);
router.get('/mine/stats', authenticate, requireRole('business'), getMyStats);
router.get('/:id',        getBusiness);
router.put('/:id',        authenticate, requireRole('business'), updateBusiness);
router.put('/:id/status', authenticate, requireRole('business'), toggleStatus);

module.exports = router;
