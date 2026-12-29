const mongoose = require('mongoose');
const Project = require('../models/Project');
const ProjectMember = require('../models/ProjectManager');
const AppError = require('../utils/AppError');

const projectPopulation = {
    path: 'project',
    populate: { path: 'owner', select: 'name avatar' }
};

const createProject = async (userId, projectData) => {

    const {
        name,
        description,
        startDate,
        deadline
    } = projectData;

    const session = await mongoose.startSession();

    try {

        session.startTransaction();

        const [project] = await Project.create([{
            name,
            description,
            startDate,
            deadline,
            owner: userId
        }], { session });

        await ProjectMember.create([{
            project: project._id,
            user: userId,
            role: 'OWNER'
        }], { session });

        await session.commitTransaction();
        return project;

    } catch (error) {

        if (session.inTransaction()) {
            await session.abortTransaction();
        }
        throw error;

    } finally {

        await session.endSession();

    }
};

const getMyProjects = async (userId) => {
    const memberships = await ProjectMember.find({ user: userId })
        .populate(projectPopulation)
        .lean();

    return memberships
        .filter(({ project }) => project)
        .map(({ project, role, joinedAt }) => ({
            ...project,
            role,
            joinedAt
        }));
};

const getProjectById = async (userId, projectId) => {
    const membership = await ProjectMember.findOne({
        user: userId,
        project: projectId
    }).populate(projectPopulation).lean();

    if (!membership?.project) {
        throw new AppError('Project not found', 404);
    }

    const { project, role, joinedAt } = membership;
    return { ...project, role, joinedAt };
};

module.exports = {
    createProject,
    getMyProjects,
    getProjectById
};
