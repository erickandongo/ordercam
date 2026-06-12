const { validationResult } = require('express-validator');

function validate(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  const fields = {};
  for (const err of errors.array()) {
    fields[err.path] = err.msg;
  }

  return res.status(400).json({
    success: false,
    error: { code: 'VALIDATION_ERROR', message: 'Invalid request data', fields },
  });
}

module.exports = validate;
