const { body, param } = require('express-validator');

const projectId = param('projectId').isMongoId();
const taskId = param('taskId').isMongoId();

const fields = [
    body('description').optional().isString().trim().isLength({ max: 1000 }),
    body('assignedTo').optional().if(value => value !== null).isString().isMongoId(),
    body('status').optional().isString().isIn(['TODO', 'IN_PROGRESS', 'DONE']),
    body('priority').optional().isString().isIn(['LOW', 'MEDIUM', 'HIGH']),
    body('deadline').optional().if(value => value !== null).isString().isISO8601({ strict: true })
];

const create = [
    projectId,
    body('title').isString().trim().isLength({ min: 3, max: 100 }),
    ...fields
];

const update = [
    projectId, taskId,
    body('title').optional().isString().trim().isLength({ min: 3, max: 100 }),
    ...fields
];

module.exports = { projectId, taskId, create, update };
