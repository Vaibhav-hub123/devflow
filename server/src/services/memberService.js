const ProjectMember = require('../models/ProjectManager');
const Task = require('../models/Task');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const requireMembership = async (userId, projectId) => {
    const membership = await ProjectMember.findOne({ user: userId, project: projectId });

    if (!membership) {
        throw new AppError('Project not found', 404);
    }

    return membership;
};

const addMember = async (userId, projectId, memberData) => {
    const { email, role = 'MEMBER' } = memberData;
    const membership = await requireMembership(userId, projectId);

    if (!['OWNER', 'ADMIN'].includes(membership.role)) {
        throw new AppError(
            'You do not have permission to add members', 403
        );
    }

    if (!['ADMIN', 'MEMBER', 'VIEWER'].includes(role)) {
        throw new AppError('Invalid role', 400);
    }

    if (membership.role === 'ADMIN' && role === 'ADMIN') {
        throw new AppError(
            'Only the owner can add admins', 403
        );
    }

    const targetUser = await User.findOne({
        email:email.trim().toLowerCase()
    }).select('name email avatar')

     if (!targetUser) {
        throw new AppError('User not found', 404);
    }

    const existingMember = await ProjectMember.findOne({
        project : projectId,
        user: targetUser._id
    });
    
    if (existingMember) {
        throw new AppError(
            'User is already a project member', 409
        );
    }
    
    const newMember = await ProjectMember.create({
        project:projectId,
        user:targetUser._id,
        role
    });
    
    return newMember.populate('user', 'name email avatar');
};

const getMembers = async (userId, projectId) => {
    await requireMembership(userId, projectId);
    return ProjectMember.find({ project: projectId })
        .populate('user', 'name email avatar');
};

const removeMember = async (userId, projectId, targetUserId) => {
    const membership = await requireMembership(userId, projectId);

    if (!['OWNER', 'ADMIN'].includes(membership.role)) {
        throw new AppError('You do not have permission to remove members', 403);
    }

    const target = await ProjectMember.findOne({ project: projectId, user: targetUserId });
    if (!target) {
        throw new AppError('Member not found', 404);
    }

    if (target.role === 'OWNER') {
        throw new AppError('The project owner cannot be removed', 403);
    }

    if (membership.role === 'ADMIN' && target.role === 'ADMIN') {
        throw new AppError('Only the owner can remove admins', 403);
    }

    await ProjectMember.db.transaction(async session => {
        const result = await ProjectMember.deleteOne({ _id: target._id, role: target.role }, { session });
        if (!result.deletedCount) {
            throw new AppError('Membership changed, please retry', 409);
        }
        await Task.updateMany(
            { project: projectId, assignedTo: targetUserId },
            { $set: { assignedTo: null } },
            { session }
        );
    });
};

module.exports = { addMember, getMembers, removeMember, requireMembership };
