const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");
const { ValidationError } = require("../errors");

const UKURAN_MAKS_BYTE = 2 * 1024 * 1024; // 2 MB

// Middleware upload dokumen KHS (infrastructure): simpan ke disk dengan nama acak
// (bukan nama dari user) supaya aman dari path traversal / nama file bentrok.
function createUpload(uploadDir) {
  fs.mkdirSync(uploadDir, { recursive: true });

  return multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => cb(null, uploadDir),
      filename: (req, file, cb) =>
        cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.pdf`),
    }),
    limits: { fileSize: UKURAN_MAKS_BYTE, files: 1 },
    fileFilter: (req, file, cb) => {
      const isPdf =
        file.mimetype === "application/pdf" &&
        path.extname(file.originalname).toLowerCase() === ".pdf";
      if (!isPdf) {
        return cb(new ValidationError("dokumen KHS harus berformat PDF"));
      }
      return cb(null, true);
    },
  });
}

module.exports = { createUpload, UKURAN_MAKS_BYTE };
