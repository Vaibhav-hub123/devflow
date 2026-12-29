const { createProject } = require('../services/projectService');

const create = async (req, res, next) => {
    try {
        const project = await createProject(req.user.userId, req.body);
        res.status(201).json({ success: true, project });
    } catch (error) {
        next(error);
    }
};

module.exports = { create };
