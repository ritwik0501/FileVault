const express = require("express");
const fileRoutes = require("./modules/files/file.routes");

const app = express();
const cors = require("cors");

app.use(cors());

app.use(express.json());

// routes
app.use("/files", fileRoutes);

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "LinkVault backend is running"
  });
});

module.exports = app;
