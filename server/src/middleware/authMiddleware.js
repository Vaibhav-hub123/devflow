const jwt = require("jsonwebtoken");
const AppError = require('../utils/AppError');

function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new AppError('Authorization header is missing or invalid', 401));
    }
    const token = authHeader.substring(7);
    
    try{
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET,{algorithms:["HS256"]});
        req.user = decoded;
        next();
    }
    catch(error){
        return next(new AppError('Invalid or expired token', 401));
    }
}

module.exports = authenticate;
