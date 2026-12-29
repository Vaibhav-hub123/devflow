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
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET,{algorithms:["HS256"]});
        req.user = decoded;
        next();
    }
    catch(error){
        const authError = new Error('Invalid or expired token');
        authError.statusCode = 401;
        return next(authError);
    }
}

module.exports = authenticate;