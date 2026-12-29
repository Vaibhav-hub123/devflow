const express = require('express');

const authenticate = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { createProjectValidator, updateProjectValidator } = require('../validators/projectValidator');
const { create, getAll, getOne, update } = require('../controllers/projectController');

const router = express.Router();

router.get('/', authenticate, getAll);
router.get('/:projectId', authenticate, getOne);

router.post(
    '/',
    authenticate,
    createProjectValidator,
    validate,
    create
);

router.patch(
    '/:projectId',
    authenticate,
    updateProjectValidator,
    validate,
    update
);

module.exports = router;
