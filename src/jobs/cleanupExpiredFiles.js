const fs = require("fs");
const path = require("path");
const cron = require("node-cron");
const File = require("../modules/files/file.model");
console.log("✅ cleanupExpiredFiles job file loaded");


const UPLOAD_DIR = path.join(__dirname, "../../uploads");

cron.schedule("*/10 * * * *", async () => {
  console.log("🧹 Running cleanup job...");

  try {
    const expiredFiles = await File.find({
      expiresAt: { $lt: new Date() }
    });

    for (const file of expiredFiles) {
      const filePath = path.join(UPLOAD_DIR, file.storedName);

      // Delete file from disk
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`🗑️ Deleted file: ${file.storedName}`);
      }

      // Delete DB record
      await File.deleteOne({ _id: file._id });
    }

    console.log(`✅ Cleanup done. Removed ${expiredFiles.length} files.`);
  } catch (error) {
    console.error("❌ Cleanup job failed:", error);
  }
});
