const { rateLimit } = require('express-rate-limit');

const loginLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 5,

    standardHeaders: 'draft-8',

    legacyHeaders: false,

    skipSuccessfulRequests: true,

    message: {
        success: false,
        message: "Too many login attempts. Please try again later."
    }
});

const globalLimiter = rateLimit({
    windowMs: 15*60*1000,
    limit :200,
    standardHeaders:'draft-8',
    legacyHeaders:false,
    message:{
        success:false,
        message:"Too many attemps. please try again later."
    }
});

const registerLimiter = rateLimit({
    windowMs:60 * 60 * 1000,
    limit :5,
    standardHeaders:'draft-8',
    legacyHeaders:false,
    message:{
        success:false,
        message:"Too many register attemps. please try again later."
    }
})

const refreshLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit :30,
    standardHeaders:'draft-8',
    legacyHeaders:false,
    message:{
        success:false,
        message:"Too many refresh attemps. please try again later."
    }
})

module.exports = {
    globalLimiter,
    loginLimiter,
    registerLimiter,
    refreshLimiter
};