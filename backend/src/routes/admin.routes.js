const router = require('express').Router();
const { authenticate, requireRole } = require('../middlewares/auth');
const { listUsers, blockUser, deleteUser, listBusinesses, approveBusiness, getAnalytics } = require('../controllers/admin.controller');

const guard = [authenticate, requireRole('admin')];

router.get('/users',                  ...guard, listUsers);
router.put('/users/:id/block',        ...guard, blockUser);
router.delete('/users/:id',           ...guard, deleteUser);
router.get('/businesses',             ...guard, listBusinesses);
router.put('/businesses/:id/approve', ...guard, approveBusiness);
router.get('/analytics',              ...guard, getAnalytics);

module.exports = router;
