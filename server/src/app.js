const express = require("express");
const app = express();

app.get('/api/v1/health', (req, res) => {
  res.send({
    success: true,
    message: "DevFlow API is running",
  });
});

module.exports = app;