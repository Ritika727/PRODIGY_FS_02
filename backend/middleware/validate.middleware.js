const { body, validationResult } = require('express-validator');

// Runs after the rule chains below and turns any failures into a clean 400 response.
function handleValidation(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: 'Validation failed.',
            errors: errors.array().map((e) => ({ field: e.path, message: e.msg }))
        });
    }
    next();
}

// Validation rules for creating/updating an employee.
// Server-side validation is the one that actually matters for security —
// the frontend checks are just for a faster, friendlier user experience.
const employeeValidationRules = [
    body('first_name')
        .trim()
        .notEmpty().withMessage('First name is required.')
        .isLength({ max: 50 }).withMessage('First name must be under 50 characters.'),

    body('last_name')
        .trim()
        .notEmpty().withMessage('Last name is required.')
        .isLength({ max: 50 }).withMessage('Last name must be under 50 characters.'),

    body('email')
        .trim()
        .notEmpty().withMessage('Email is required.')
        .isEmail().withMessage('Must be a valid email address.')
        .normalizeEmail(),

    body('phone')
        .optional({ checkFalsy: true })
        .matches(/^[0-9+\-\s()]{7,20}$/).withMessage('Phone number format is invalid.'),

    body('department_id')
        .notEmpty().withMessage('Department is required.')
        .isInt({ min: 1 }).withMessage('Department must be a valid selection.'),

    body('position')
        .trim()
        .notEmpty().withMessage('Position/title is required.')
        .isLength({ max: 100 }).withMessage('Position must be under 100 characters.'),

    body('salary')
        .notEmpty().withMessage('Salary is required.')
        .isFloat({ gt: 0 }).withMessage('Salary must be a positive number.'),

    body('date_of_joining')
        .notEmpty().withMessage('Date of joining is required.')
        .isISO8601().withMessage('Date of joining must be a valid date (YYYY-MM-DD).'),

    body('status')
        .optional()
        .isIn(['active', 'inactive']).withMessage('Status must be active or inactive.')
];

const loginValidationRules = [
    body('email').trim().notEmpty().withMessage('Email is required.').isEmail().withMessage('Invalid email.'),
    body('password').notEmpty().withMessage('Password is required.')
];

module.exports = { handleValidation, employeeValidationRules, loginValidationRules };
