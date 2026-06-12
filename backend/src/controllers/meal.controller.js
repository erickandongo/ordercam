const Meal = require('../models/Meal');
const Business = require('../models/Business');

async function listMeals(req, res, next) {
  try {
    const { businessId, category, all } = req.query;
    if (!businessId) {
      return res.status(400).json({ success: false, error: { code: 'MISSING_PARAMS', message: 'businessId is required' } });
    }
    const filter = { business: businessId };
    if (!all) filter.isAvailable = true;
    if (category) filter.category = category;

    const meals = await Meal.find(filter).sort({ category: 1, name: 1 });
    res.json({ success: true, data: meals });
  } catch (err) {
    next(err);
  }
}

async function getMeal(req, res, next) {
  try {
    const meal = await Meal.findById(req.params.id).populate('business', 'name city');
    if (!meal) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Meal not found' } });
    }
    res.json({ success: true, data: meal });
  } catch (err) {
    next(err);
  }
}

async function createMeal(req, res, next) {
  try {
    const myBusiness = await Business.findOne({ owner: req.user._id });
    if (!myBusiness) {
      return res.status(403).json({ success: false, error: { code: 'NO_BUSINESS', message: 'You do not have a business profile' } });
    }
    const { name, description, price, category, currency } = req.body;
    const meal = await Meal.create({ business: myBusiness._id, name, description, price, category, currency });
    res.status(201).json({ success: true, data: meal });
  } catch (err) {
    next(err);
  }
}

async function updateMeal(req, res, next) {
  try {
    const myBusiness = await Business.findOne({ owner: req.user._id });
    if (!myBusiness) {
      return res.status(403).json({ success: false, error: { code: 'NO_BUSINESS' } });
    }
    const meal = await Meal.findOneAndUpdate(
      { _id: req.params.id, business: myBusiness._id },
      req.body,
      { new: true, runValidators: true },
    );
    if (!meal) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
    }
    res.json({ success: true, data: meal });
  } catch (err) {
    next(err);
  }
}

async function deleteMeal(req, res, next) {
  try {
    const myBusiness = await Business.findOne({ owner: req.user._id });
    if (!myBusiness) {
      return res.status(403).json({ success: false, error: { code: 'NO_BUSINESS' } });
    }
    const meal = await Meal.findOneAndDelete({ _id: req.params.id, business: myBusiness._id });
    if (!meal) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
    }
    res.json({ success: true, message: 'Meal deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listMeals, getMeal, createMeal, updateMeal, deleteMeal };
