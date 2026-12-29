const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = 500;
    let message = "Internal server error";

    if (err.isOperational) {
        statusCode = err.statusCode;
        message = err.message;
    } else if (err.code === 11000) {
        statusCode = 409;
        message = "Resource already exists";
    } else if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID";
    } else if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Invalid input data";
    } else if (err.type === "entity.parse.failed") {
        statusCode = 400;
        message = "Invalid JSON format";
    } else {
        console.error(err);
    }

    res.status(statusCode).json({ success: false, message });
};

module.exports = errorHandler;
