const { body, validationResult } = require('express-validator');

// Validation rules
const validateSignup = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be 3-30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscore'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage('Password must contain at least one letter and one number'),
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('Invalid email address'),
  
  body('phone')
    .optional()
    .isMobilePhone()
    .withMessage('Invalid phone number')
];

const validateLogin = [
  body('username').notEmpty().withMessage('Username required'),
  body('password').notEmpty().withMessage('Password required')
];

const validateTransfer = [
  body('to')
    .notEmpty()
    .withMessage('Recipient ID required')
    .isMongoId()
    .withMessage('Invalid recipient ID'),
  
  body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0')
    .isFloat({ max: 1000000 })
    .withMessage('Amount cannot exceed 1,000,000'),
  
  body('description')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Description too long')
];

// Validation result handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

module.exports = {
  validateSignup,
  validateLogin,
  validateTransfer,
  handleValidationErrors
};