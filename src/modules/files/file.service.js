const crypto = require("crypto");
const path = require("path");
const fs = require("fs");
const File = require("./file.model");

function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

async function saveFileMetadata({
  originalName,
  storedName,
  mimeType,
  size,
  expiresAt,
  maxDownloads,
  passwordHash
}) {
  const token = generateToken();

  const fileDoc = await File.create({
    originalName,
    storedName,
    mimeType,
    size,
    downloadToken: token,
    expiresAt,
    maxDownloads,
    passwordHash
  });

  return fileDoc;
}

module.exports = {
  saveFileMetadata
};
