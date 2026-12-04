const express = require("express");

// Kontrak API mengikuti contoh endpoint di slide 11 Pertemuan 14
// (POST/GET/PUT /api/v1/pendaftar, GET dengan filter status)
function createPengajuanRoutes(controller, upload) {
  const router = express.Router();

  // POST berupa multipart/form-data karena melampirkan dokumen KHS (field "dokumen")
  router.post("/", upload.single("dokumen"), controller.create);
  router.get("/", controller.list);
  router.get("/:id", controller.getById);
  router.get("/:id/dokumen", controller.getDokumen);
  router.put("/:id/status", controller.updateStatus);

  return router;
}

module.exports = createPengajuanRoutes;
