// Controller: cuma urusan HTTP (parsing request, bentuk response).
// Logika bisnis ada di Service - sesuai pola Controller/Service.
const fs = require("fs");
const path = require("path");
const { NotFoundError } = require("../errors");

// Field form (multipart) selalu berupa string, jadi angka perlu dikonversi dulu.
function keAngka(nilai) {
  if (typeof nilai === "string" && nilai.trim() !== "") {
    return Number(nilai);
  }
  return nilai;
}

function createController(pengajuanService, { uploadDir }) {
  return {
    create(req, res, next) {
      try {
        const dokumen = req.file
          ? {
              namaAsli: req.file.originalname,
              namaFile: req.file.filename,
              ukuran: req.file.size,
              mimetype: req.file.mimetype,
            }
          : undefined;

        const pengajuan = pengajuanService.createPengajuan({
          nim: req.body.nim,
          ipk: keAngka(req.body.ipk),
          penghasilanOrtu: keAngka(req.body.penghasilanOrtu),
          dokumen,
        });
        res.status(201).json(pengajuan);
      } catch (err) {
        // Pengajuan gagal: hapus file yang sudah terlanjur tersimpan
        if (req.file) {
          fs.unlink(req.file.path, () => {});
        }
        next(err);
      }
    },

    getById(req, res, next) {
      try {
        const pengajuan = pengajuanService.getPengajuanById(req.params.id);
        res.status(200).json(pengajuan);
      } catch (err) {
        next(err);
      }
    },

    getDokumen(req, res, next) {
      try {
        const pengajuan = pengajuanService.getPengajuanById(req.params.id);
        if (!pengajuan.dokumen) {
          throw new NotFoundError(`Dokumen pengajuan ${req.params.id} tidak ditemukan`);
        }
        res.setHeader(
          "Content-Disposition",
          `inline; filename="${encodeURIComponent(pengajuan.dokumen.namaAsli)}"`
        );
        res.type("application/pdf");
        res.sendFile(path.resolve(uploadDir, pengajuan.dokumen.namaFile), (err) => {
          if (err) {
            next(new NotFoundError("File dokumen tidak ditemukan di server"));
          }
        });
      } catch (err) {
        next(err);
      }
    },

    list(req, res, next) {
      try {
        const { status, nim } = req.query;
        const result = pengajuanService.listPengajuan({ status, nim });
        res.status(200).json(result);
      } catch (err) {
        next(err);
      }
    },

    updateStatus(req, res, next) {
      try {
        const pengajuan = pengajuanService.updateStatus(req.params.id, req.body.status);
        res.status(200).json(pengajuan);
      } catch (err) {
        next(err);
      }
    },
  };
}

module.exports = createController;
