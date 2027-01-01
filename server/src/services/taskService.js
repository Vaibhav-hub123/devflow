const Task = require('../models/Task');
const ProjectMember = require('../models/ProjectManager');
const AppError = require('../utils/AppError');
const { requireMembership } = require('./memberService');

const checkWriteAccess = async (userId, projectId, data) => {
    const membership = await requireMembership(userId, projectId);
    if (!['OWNER', 'ADMIN', 'MEMBER'].includes(membership.role)) {
        throw new AppError('You cannot create or update tasks', 403);
    }

    if (data.assignedTo) {
        const member = await ProjectMember.exists({ project: projectId, user: data.assignedTo });
        if (!member) {
            throw new AppError('Assignee must be a project member', 400);
        }
    }
};

const createTask = async (userId, projectId, data) => {
    await checkWriteAccess(userId, projectId, data);
    const task = await Task.create({
        ...data,
        project: projectId,
        createdBy: userId
    });

    return task.populate('assignedTo', 'name email avatar');
};

const getTasks = async (userId, projectId) => {
    await requireMembership(userId, projectId);
    return Task.find({ project: projectId }).populate('assignedTo', 'name email avatar');
};

const updateTask = async (userId, projectId, taskId, data) => {
    await checkWriteAccess(userId, projectId, data);
    if (!Object.keys(data).length) {
        throw new AppError('Provide at least one task field to update', 400);
    }

    const task = await Task.findOneAndUpdate(
        { _id: taskId, project: projectId },
        { $set: data },
        { returnDocument: 'after', runValidators: true }
    );
    if (!task) throw new AppError('Task not found', 404);
    return task.populate('assignedTo', 'name email avatar');
};

const deleteTask = async (userId, projectId, taskId) => {
    const membership = await requireMembership(userId, projectId);
    if (!['OWNER', 'ADMIN'].includes(membership.role)) {
        throw new AppError('Only owners and admins can delete tasks', 403);
    }

    const task = await Task.findOneAndDelete({ _id: taskId, project: projectId });
    if (!task) throw new AppError('Task not found', 404);
};

module.exports = { createTask, getTasks, updateTask, deleteTask };
