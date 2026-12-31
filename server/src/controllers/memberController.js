const { addMember } = require('../services/memberService');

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

module.exports = { add };