function errorHandler(error,req,res,next){
    const statusCode = error.statusCode || 500;
    const message = error.type === 'entity.parse.failed'
        ? 'Malformed JSON'
        : error.message || 'Internal server error';

    res.status(statusCode).json({
        success:false,
        message:message
    });
}

module.exports = errorHandler;
