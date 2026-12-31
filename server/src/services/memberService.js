const ProjectManager = require('../models/ProjectManager');
const ProjectMember = require('../models/ProjectManager');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const addMember = async (userId, projectId, memberData) => {
    // Your implementation
    const {email,role = 'Member'} = memberData;
    
    const membership = await ProjectManager.findOne({
        user : userId,
        project: projectId
    });

    if(!membership){
        throw new AppError('Project not found' , 404);
    }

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

    const targetUser = await findOne({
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

module.exports = { addMember };