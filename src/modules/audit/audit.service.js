const AuditLog = require("./audit.model");

async function logEvent({
  fileId = null,
  token,
  req,
  status,
  reason
}) {
  try {
    await AuditLog.create({
      fileId,
      token,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"],
      status,
      reason
    });
  } catch (err) {
    // ❗ NEVER break main flow
    console.error("Audit log failed:", err.message);
  }
}

module.exports = { logEvent };
