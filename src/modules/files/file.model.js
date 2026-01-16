const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema({
  originalName: {
    type: String,
    required: true
  },
  storedName: {
    type: String,
    required: true,
    unique: true
  },
  mimeType: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  downloadToken: {
    type: String,
    required: true,
    unique: true
  },
  expiresAt: {
    type: Date,
    required: true
  },
  maxDownloads: {
    type: Number,
    default: 1
  },
  currentDownloads: {
    type: Number,
    default: 0
  }
  ,
  passwordHash: {
  type: String,
  default: null
}
}, { timestamps: true });

module.exports = mongoose.model("File", fileSchema);
