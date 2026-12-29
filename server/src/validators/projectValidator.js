const { body } = require('express-validator');

const createProjectValidator = [
    body('name')
        .isString().withMessage('Project name is required').bail()
        .trim()
        .isLength({ min: 3, max: 100 })
        .withMessage('Project name must be between 3 and 100 characters'),

    body('description')
        .optional()
        .isString().withMessage('Description must be a string').bail()
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Description must not exceed 1000 characters'),

    body(['startDate', 'deadline'])
        .optional()
        .isString().bail()
        .isISO8601({ strict: true })
        .withMessage('Please provide a valid ISO 8601 date')
        .bail()
        .toDate(),

    body('deadline')
        .optional()
        .custom((deadline, { req }) => {
            const { startDate } = req.body;
            if (startDate instanceof Date && deadline < startDate) {
                throw new Error('Deadline cannot be before the start date');
            }
            return true;
        })
];

module.exports = { createProjectValidator };
