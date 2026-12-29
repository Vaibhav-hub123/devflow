const express = require('express');

const authenticate = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { createProjectValidator } = require('../validators/projectValidator');
const { create } = require('../controllers/projectController');

const router = express.Router();

router.post(
    '/',
    authenticate,
    createProjectValidator,
    validate,
    create
);

module.exports = router;
