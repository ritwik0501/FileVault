const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");
const bcrypt = require("bcrypt");
const { saveFileMetadata } = require("./file.service");

const UPLOAD_DIR = path.join(__dirname, "../../../uploads");
const TEMP_DIR = path.join(UPLOAD_DIR, "temp");

// Ensure directories exist
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR, { recursive: true });

// Multer config for chunks
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const { uploadId } = req.query; // ✅ Read from Query String
    const chunkDir = path.join(TEMP_DIR, uploadId);
    if (!fs.existsSync(chunkDir)) {
      fs.mkdirSync(chunkDir, { recursive: true });
    }
    cb(null, chunkDir);
  },
  filename: function (req, file, cb) {
    const { chunkIndex } = req.query; // ✅ Read from Query String
    cb(null, chunkIndex);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB per chunk limit is safer
});

// 1. Upload a single chunk
async function uploadChunk(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No chunk uploaded" });
    }
    res.status(200).json({ message: "Chunk uploaded" });
  } catch (error) {
    console.error("Chunk upload error:", error);
    res.status(500).json({ message: "Chunk upload failed" });
  }
}

// 2. Complete upload and merge
async function completeChunkUpload(req, res) {
  try {
    const { uploadId, fileName, totalChunks, password } = req.body;
    console.log(`[Merge] Starting merge for ${uploadId}, file: ${fileName}, chunks: ${totalChunks}`);
    
    const chunkDir = path.join(TEMP_DIR, uploadId);
    
    if (!fs.existsSync(chunkDir)) {
        return res.status(400).json({ message: "Upload session not found" });
    }

    // Verify all chunks exist
    for (let i = 0; i < totalChunks; i++) {
        const chunkPath = path.join(chunkDir, i.toString());
        if (!fs.existsSync(chunkPath)) {
            console.error(`[Merge] Missing chunk ${i}`);
            return res.status(400).json({ message: `Missing chunk ${i}` });
        }
    }

    // Generate final filename
    const uniqueName = crypto.randomBytes(16).toString("hex") + path.extname(fileName);
    const finalPath = path.join(UPLOAD_DIR, uniqueName);
    const writeStream = fs.createWriteStream(finalPath);

    // Merge chunks
    for (let i = 0; i < totalChunks; i++) {
      const chunkPath = path.join(chunkDir, i.toString());
      const chunkBuffer = fs.readFileSync(chunkPath);
      writeStream.write(chunkBuffer);
      // Removed fs.unlinkSync to prevent EBUSY errors on Windows
    }

    writeStream.end();
    
    // Wait for write to finish to ensure data integrity
    await new Promise((resolve, reject) => {
        writeStream.on('finish', resolve);
        writeStream.on('error', reject);
    });

    // Clean up temp dir (Best effort)
    try {
        fs.rmSync(chunkDir, { recursive: true, force: true });
    } catch (cleanupAuth) {
        console.warn("[Merge] Cleanup warning (non-fatal):", cleanupAuth.message);
    }

    // Save metadata
    let passwordHash = null;
    if (password) {
      passwordHash = await bcrypt.hash(password, 10);
    }

    const fileStat = fs.statSync(finalPath);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const fileDoc = await saveFileMetadata({
      originalName: fileName,
      storedName: uniqueName,
      mimeType: "application/octet-stream", // or detect from ext
      size: fileStat.size,
      expiresAt,
      maxDownloads: 1,
      passwordHash
    });

    const downloadLink = `http://localhost:5000/files/download/${fileDoc.downloadToken}`;

    res.status(201).json({
      message: "File merged successfully",
      downloadLink
    });

  } catch (error) {
    console.error("Merge error:", error);
    res.status(500).json({ message: "File merge failed" });
  }
}

// ✅ EXPORT BOTH
module.exports = {
  upload,
  uploadChunk,
  completeChunkUpload
};
