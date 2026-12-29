const express = require("express");
const router = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const cookieParser = require("cookie-parser");
const AppError = require("./utils/AppError");
const errorHandler = require("./middleware/errorHandler");
const {globalLimiter} = require("./middleware/rateLimiter");

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use('/api/v1', globalLimiter);
app.use('/api/v1/auth' , router);
app.use('/api/v1/projects', projectRoutes);
app.get('/api/v1/health', (req, res) => {
  res.send({
    success: true,
    message: "DevFlow API is running",
  });
});

app.use((req, res, next) => {
  next(new AppError("Route not found", 404));
});

app.use(errorHandler);

module.exports = app;
