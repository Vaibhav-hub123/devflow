const express = require('express');

const authenticate = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { createProjectValidator, updateProjectValidator } = require('../validators/projectValidator');
const { create, getAll, getOne, update ,remove} = require('../controllers/projectController');
const { add, list, removeMemberFromProject } = require('../controllers/memberController');
const { addMemberValidator } = require('../validators/memberValidators');
const tasks = require('../controllers/taskController');
const rules = require('../validators/taskValidator');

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
router.get('/:projectId/members', authenticate, list);
router.delete('/:projectId/members/:userId', authenticate, removeMemberFromProject);

router.post('/:projectId/tasks', authenticate, rules.create, validate, tasks.create);
router.get('/:projectId/tasks', authenticate, rules.projectId, validate, tasks.getAll);
router.patch('/:projectId/tasks/:taskId', authenticate, rules.update, validate, tasks.update);
router.delete('/:projectId/tasks/:taskId', authenticate, rules.projectId, rules.taskId, validate, tasks.remove);

module.exports = router;
