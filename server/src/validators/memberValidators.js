const { body } = require('express-validator');

const addMemberValidator = [
    body('email')
        .isString()
        .withMessage('Email is required')
        .bail()
        .trim()
        .isEmail()
        .withMessage('Invalid email address'),

    body('role')
        .optional()
        .isString()
        .withMessage('Role must be a string')
        .bail()
        .isIn(['ADMIN', 'MEMBER', 'VIEWER'])
        .withMessage('Invalid role')
];

module.exports = { addMemberValidator };