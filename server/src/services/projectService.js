const mongoose = require('mongoose');
const Project = require('../models/Project');
const ProjectMember = require('../models/ProjectManager');
const Task = require('../models/Task');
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

const updateProject = async (userId, projectId, updateData) => {
    const membership = await ProjectMember.findOne({
        user: userId,
        project: projectId
    });

    if (!membership) {
        throw new AppError('Project not found', 404);
    }

    if (!['OWNER', 'ADMIN'].includes(membership.role)) {
        throw new AppError('You do not have permission to update this project', 403);
    }

    const project = await Project.findById(projectId);
    if (!project) {
        throw new AppError('Project not found', 404);
    }

    const allowedFields = ['name', 'description', 'status', 'startDate', 'deadline'];
    for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
            project[field] = updateData[field];
        }
    }

    if (project.startDate && project.deadline && project.deadline < project.startDate) {
        throw new AppError('Deadline cannot be before the start date', 400);
    }

    return project.save();
};


const deleteProject = async (userId, projectId) => {
    const session = await mongoose.startSession();
    try{
        session.startTransaction();

        const membership = await ProjectMember.findOne({
            user:userId,
            project:projectId
        }).session(session);

        if(!membership){
            throw new AppError('Project not found' , 404);
        }
        if(membership.role !== 'OWNER'){
            throw new AppError('You do not have permission to delete this project' , 403);
        }

        const project = await Project.findOneAndDelete({
            _id:projectId
        },{session});

        if(!project){
            throw new AppError('project does not exist' , 404);
        }
        await ProjectMember.deleteMany({ project: projectId }, { session });
        await Task.deleteMany({ project: projectId }, { session });

        await session.commitTransaction();

        return project;
    }
    catch(error){
        if(session.inTransaction()){
            await session.abortTransaction();
        }
        throw error;
    }
    finally{
        await session.endSession();
    }
};


module.exports = {
    createProject,
    getMyProjects,
    getProjectById,
    updateProject,
    deleteProject
};
