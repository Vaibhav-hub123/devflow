const express = require('express');

const authenticate = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { createProjectValidator, updateProjectValidator } = require('../validators/projectValidator');
const { create, getAll, getOne, update ,remove} = require('../controllers/projectController');
const { add } = require('../controllers/memberController');
const { addMemberValidator } = require('../validators/memberValidator');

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

router.delete('/:projectId',authenticate, remove);
router.post('/:projectId/members',authenticate,addMemberValidator,validate,add);
module.exports = router;
