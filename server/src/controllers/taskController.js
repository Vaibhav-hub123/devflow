const { matchedData } = require('express-validator');
const taskService = require('../services/taskService');

const taskFields = req => matchedData(req, { locations: ['body'] });

const create = async (req, res) => {
    const task = await taskService.createTask(req.user.userId, req.params.projectId, taskFields(req));
    res.status(201).json({ success: true, task });
};

const getAll = async (req, res) => {
    const tasks = await taskService.getTasks(req.user.userId, req.params.projectId);
    res.json({ success: true, tasks });
};

const update = async (req, res) => {
    const { projectId, taskId } = req.params;
    const task = await taskService.updateTask(req.user.userId, projectId, taskId, taskFields(req));
    res.json({ success: true, task });
};

const remove = async (req, res) => {
    const { projectId, taskId } = req.params;
    await taskService.deleteTask(req.user.userId, projectId, taskId);
    res.json({ success: true, message: 'Task deleted successfully' });
};

module.exports = { create, getAll, update, remove };
