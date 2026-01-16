const path = require("path");
const fs = require("fs");
const File = require("./file.model");
const bcrypt = require("bcrypt");
const { logEvent } = require("../audit/audit.service");

async function downloadFile(req, res) {
  try {
    const { token } = req.params;
    const password = req.query.password;

    // 1️⃣ Find file metadata FIRST
    const file = await File.findOne({ downloadToken: token });

   if (!file) {
  await logEvent({
    token,
    req,
    status: "FAILED",
    reason: "invalid-token"
  });

  return res.status(404).json({ message: "Invalid download link" });
}


    // 2️⃣ Expiry check
  if (file.expiresAt < new Date()) {
  await logEvent({
    fileId: file._id,
    token,
    req,
    status: "FAILED",
    reason: "expired"
  });

  return res.status(410).json({ message: "Link has expired" });
}


    // 🔐 3️⃣ Password protection check (AFTER file exists)
 if (file.passwordHash) {
  if (!password) {
    await logEvent({
      fileId: file._id,
      token,
      req,
      status: "FAILED",
      reason: "password-missing"
    });

    return res.status(401).json({ message: "Password required" });
  }

  const isValid = await bcrypt.compare(password, file.passwordHash);
  if (!isValid) {
    await logEvent({
      fileId: file._id,
      token,
      req,
      status: "FAILED",
      reason: "wrong-password"
    });

    return res.status(403).json({ message: "Invalid password" });
  }
}


   if (file.currentDownloads >= file.maxDownloads) {
  await logEvent({
    fileId: file._id,
    token,
    req,
    status: "FAILED",
    reason: "download-limit"
  });
  await logEvent({
  fileId: file._id,
  token,
  req,
  status: "SUCCESS",
  reason: "downloaded"
});


  return res.status(403).json({ message: "Download limit reached" });
}


    // 5️⃣ Absolute file path
    const filePath = path.join(
      __dirname,
      "../../../uploads",
      file.storedName
    );

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File not found on server" });
    }

    // 🔥 6️⃣ Consume download immediately
    file.currentDownloads += 1;
    await file.save();

    // 7️⃣ Set headers
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${file.originalName}"`
    );
    res.setHeader("Content-Type", file.mimeType);

    // 8️⃣ Stream file
    const readStream = fs.createReadStream(filePath);
    readStream.pipe(res);

    // 🔥 9️⃣ Self-destruct after successful download
    res.on("finish", async () => {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      await File.deleteOne({ _id: file._id });
      console.log(`🧨 One-time file destroyed: ${file.storedName}`);
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Download failed" });
  }
}

module.exports = { downloadFile };
