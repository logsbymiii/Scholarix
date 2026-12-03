// Controller: cuma urusan HTTP (parsing request, bentuk response).
// Logika bisnis ada di Service - sesuai pola Controller/Service.

function createController(pengajuanService) {
  return {
    create(req, res, next) {
      try {
        const pengajuan = pengajuanService.createPengajuan(req.body);
        res.status(201).json(pengajuan);
      } catch (err) {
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
