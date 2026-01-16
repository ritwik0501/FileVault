const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    fileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "File",
      required: false
    },
    token: {
      type: String
    },
    ipAddress: {
      type: String
    },
    userAgent: {
      type: String
    },
    status: {
      type: String, // SUCCESS | FAILED
      required: true
    },
    reason: {
      type: String // expired, wrong-password, limit-reached, success
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);
