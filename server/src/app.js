const express = require("express");
const router = require('./routes/authRoutes');
const cookieParser = require("cookie-parser");
const errorHandler = require("./middleware/errorHandler");
const {globalLimiter} = require("./middleware/rateLimiter");

const app = express();

app.use('/api/v1', globalLimiter);
app.use(express.json());
app.use(cookieParser());
app.use('/api/v1/auth' , router);
app.get('/api/v1/health', (req, res) => {
  res.send({
    success: true,
    message: "DevFlow API is running",
  });
});

module.exports = app;

app.use(errorHandler)
