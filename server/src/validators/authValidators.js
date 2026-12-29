const { body } = require('express-validator');

const registerValidator = [

    // Validate name
    body('name')
        .isString()
        .withMessage('Name must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Name is required')
        .bail()
        .isLength({ min: 3, max: 50 })
        .withMessage('Name must be between 3 and 50 characters'),
    // Validate email
    body('email')
        .isString()
        .withMessage('Email must be a string')
        .bail()
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email'),
    
    // Validate password
    body('password')
        .isString()
        .withMessage('Password must be a string')
        .bail()
        .notEmpty()
        .withMessage('Password is required')
        .bail()
        .isLength({ min: 8 })
        .withMessage('Password must contain at least 8 characters')
        .bail()
        .custom(value => {
            if (Buffer.byteLength(value, 'utf8') > 72) {
                throw new Error('Password must not exceed 72 bytes');
            }

            return true;
        })

];

const loginValidator = [

    // Validate email
    body('email') 
        .isString()
        .withMessage('Email must be a string')
        .bail()
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email'),
    // Check that password is a non-empty string
     body('password')
        .isString()
        .withMessage('Password must be a string')
        .bail()
        .notEmpty()
        .withMessage('Password is required')
        .bail()
        .isLength({ min: 8 })
        .withMessage('Password must contain at least 8 characters')
        .bail()
        .custom(value => {
            if (Buffer.byteLength(value, 'utf8') > 72) {
                throw new Error('Password must not exceed 72 bytes');
            }

            return true;
        })
];

module.exports = {
    registerValidator,
    loginValidator
};