const express = require("express");

// Kontrak API mengikuti contoh endpoint di slide 11 Pertemuan 14
// (POST/GET/PUT /api/v1/pendaftar, GET dengan filter status)
function createPengajuanRoutes(controller) {
  const router = express.Router();

  router.post("/", controller.create);
  router.get("/", controller.list);
  router.get("/:id", controller.getById);
  router.put("/:id/status", controller.updateStatus);

  return router;
}

module.exports = createPengajuanRoutes;
