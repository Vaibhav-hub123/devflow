const { body } = require('express-validator');

const projectName = () => body('name')
        .isString().withMessage('Project name is required').bail()
        .trim()
        .isLength({ min: 3, max: 100 })
        .withMessage('Project name must be between 3 and 100 characters');

const commonFields = [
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
        .toDate()
];

const createProjectValidator = [
    projectName(),
    ...commonFields,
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

const updateProjectValidator = [
    projectName().optional(),
    ...commonFields,
    body('status')
        .optional()
        .isString().bail()
        .isIn(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'ARCHIVED'])
        .withMessage('Invalid project status')
];

module.exports = { createProjectValidator, updateProjectValidator };
