const path = require("path");
const express = require("express");
const PengajuanRepository = require("./repositories/PengajuanRepository");
const PengajuanService = require("./services/PengajuanService");
const createPengajuanController = require("./controllers/pengajuanController");
const createPengajuanRoutes = require("./routes/pengajuanRoutes");
const { createUpload } = require("./middleware/upload");

function createApp({ uploadDir = path.join(__dirname, "..", "uploads") } = {}) {
  const app = express();
  app.use(express.json());

  // Serve halaman demo (frontend sederhana) untuk fitur Pengajuan Beasiswa
  app.use(express.static(path.join(__dirname, "..", "public")));

  const pengajuanRepository = new PengajuanRepository();
  const pengajuanService = new PengajuanService(pengajuanRepository);
  const pengajuanController = createPengajuanController(pengajuanService, { uploadDir });
  const upload = createUpload(uploadDir);

  app.use("/api/v1/pengajuan", createPengajuanRoutes(pengajuanController, upload));

  // Error handling terpusat: exception di-mapping ke HTTP code yang konsisten
  // (sesuai slide 12 "Error Handling & Logging")
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    // Error dari multer (upload) dipetakan ke 400 dengan pesan yang mudah dipahami
    if (err.name === "MulterError") {
      err.statusCode = 400;
      err.message =
        err.code === "LIMIT_FILE_SIZE"
          ? "ukuran dokumen KHS maksimal 2 MB"
          : "dokumen KHS tidak valid";
    }
    const statusCode = err.statusCode || 500;
    const message = statusCode === 500 ? "Terjadi kesalahan pada server" : err.message;
    console.error(JSON.stringify({ level: "error", name: err.name, message: err.message }));
    res.status(statusCode).json({ error: message });
  });

  return app;
}

if (require.main === module) {
  const app = createApp();
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server jalan di port ${PORT}`));
}

module.exports = createApp;
