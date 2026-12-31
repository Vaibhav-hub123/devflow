const { addMember, getMembers, removeMember } = require('../services/memberService');

const add = async (req, res, next) => {
    try {
        const member = await addMember(
            req.user.userId,
            req.params.projectId,
            req.body
        );

        res.status(201).json({
            success: true,
            message: 'Member added successfully',
            member
        });

    } catch (error) {
        next(error);
    }
};

const list = async (req, res, next) => {
    try {
        const members = await getMembers(req.user.userId, req.params.projectId);
        res.status(200).json({ success: true, members });
    } catch (error) {
        next(error);
    }
};

const removeMemberFromProject = async (req, res, next) => {
    try {
        await removeMember(req.user.userId, req.params.projectId, req.params.userId);
        res.status(200).json({ success: true, message: 'Member removed successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = { add, list, removeMemberFromProject };
