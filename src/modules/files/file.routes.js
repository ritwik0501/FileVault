const express = require("express");
const router = express.Router();
const { downloadRateLimiter } = require("../../core/middleware/rateLimiter");
const { upload, uploadChunk, completeChunkUpload } = require("./file.controller");
const { downloadFile } = require("./file.download.controller");

// Chunked Upload
router.post("/upload-chunk", upload.single("chunk"), uploadChunk);
router.post("/upload-complete", completeChunkUpload);

// Download
router.get("/download/:token",
    downloadRateLimiter,
    downloadFile);

module.exports = router;
