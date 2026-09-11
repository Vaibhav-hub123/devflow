const jwt = require("jsonwebtoken");

function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        const error = new Error('Authorization header is missing or invalid');
        error.statusCode = 401;
        return next(error);
    }
    const token = authHeader.substring(7);
    
    try{
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
        req.user = decoded;
        next();
    }
    catch(error){
        error.statusCode = 401;
        return next(error);
    }
}