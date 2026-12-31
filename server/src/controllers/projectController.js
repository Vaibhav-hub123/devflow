const { createProject, getMyProjects, getProjectById, updateProject , deleteProject  } = require('../services/projectService');

const create = async (req, res, next) => {
    try {
        const project = await createProject(req.user.userId, req.body);
        res.status(201).json({ success: true, project });
    } catch (error) {
        next(error);
    }
};

const getAll = async (req, res, next) => {
    try {
        const projects = await getMyProjects(req.user.userId);
        res.status(200).json({ success: true, count: projects.length, projects });
    } catch (error) {
        next(error);
    }
};

const getOne = async (req, res, next) => {
    try {
        const project = await getProjectById(req.user.userId, req.params.projectId);
        res.status(200).json({ success: true, project });
    } catch (error) {
        next(error);
    }
};

const update = async (req, res, next) => {
    try {
        const project = await updateProject(req.user.userId, req.params.projectId, req.body);
        res.status(200).json({ success: true, project });
    } catch (error) {
        next(error);
    }
};

const remove = async (req , res, next) => {
    try{
        const project = await deleteProject(req.user.userId , req.params.projectId);
        res.status(200).json({success: true, project});
    }catch(error){
        next(error);
    }
}
module.exports = { create, getAll, getOne, update ,remove};
