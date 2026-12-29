const mongoose = require('mongoose');
const Project = require('../models/Project');
const ProjectMember = require('../models/ProjectManager');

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

module.exports = {
    createProject
};
