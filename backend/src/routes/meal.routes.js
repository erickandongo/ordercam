const router = require('express').Router();
const { authenticate, requireRole } = require('../middlewares/auth');
const { listMeals, getMeal, createMeal, updateMeal, deleteMeal } = require('../controllers/meal.controller');

router.get('/',       listMeals);
router.get('/:id',    getMeal);
router.post('/',      authenticate, requireRole('business'), createMeal);
router.put('/:id',    authenticate, requireRole('business'), updateMeal);
router.delete('/:id', authenticate, requireRole('business'), deleteMeal);

module.exports = router;
