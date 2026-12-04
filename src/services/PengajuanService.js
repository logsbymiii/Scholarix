const { Pengajuan, STATUS } = require("../models/Pengajuan");
const { ValidationError, NotFoundError, ConflictError } = require("../errors");

// Aturan bisnis: hanya mahasiswa dengan IPK di atas 3.50 yang boleh mengajukan beasiswa
const IPK_MINIMAL = 3.5;
// Aturan bisnis: wajib melampirkan KHS/transkrip (PDF, maksimal 2 MB)
const DOKUMEN_UKURAN_MAKS = 2 * 1024 * 1024;

// Service layer: logika bisnis dipisah dari controller (pola Controller/Service,
// slide 9) supaya gampang di-unit-test tanpa perlu jalanin server HTTP.
class PengajuanService {
  constructor(pengajuanRepository) {
    this.repo = pengajuanRepository;
  }

  // FR-02 & FR-04: mengisi formulir pengajuan + cek kelengkapan isian
  createPengajuan(input) {
    this.validate(input);

    // Aturan bisnis: syarat kelayakan IPK (harus di atas 3.50)
    if (input.ipk <= IPK_MINIMAL) {
      throw new ValidationError(
        `IPK harus di atas ${IPK_MINIMAL.toFixed(2)} untuk mengajukan beasiswa (IPK kamu: ${input.ipk})`
      );
    }

    // Aturan bisnis: satu NIM hanya boleh punya 1 pengajuan yang masih diproses
    const masihDiproses = this.repo.findAll({
      nim: input.nim,
      status: STATUS.MENUNGGU_VERIFIKASI,
    });
    if (masihDiproses.length > 0) {
      throw new ConflictError(
        `NIM ${input.nim} masih memiliki pengajuan yang menunggu verifikasi (${masihDiproses[0].idPengajuan})`
      );
    }

    const pengajuan = new Pengajuan({
      idPengajuan: this.repo.nextId(),
      nim: input.nim,
      tanggalAjuan: new Date().toISOString(),
      status: STATUS.MENUNGGU_VERIFIKASI, // FR-05: status awal setelah dikirim
      ipk: input.ipk,
      penghasilanOrtu: input.penghasilanOrtu,
      dokumen: {
        namaAsli: input.dokumen.namaAsli,
        namaFile: input.dokumen.namaFile,
        ukuran: input.dokumen.ukuran,
      },
    });

    return this.repo.save(pengajuan);
  }

  getPengajuanById(id) {
    const pengajuan = this.repo.findById(id);
    if (!pengajuan) {
      throw new NotFoundError(`Pengajuan dengan id ${id} tidak ditemukan`);
    }
    return pengajuan;
  }

  listPengajuan(filter) {
    return this.repo.findAll(filter);
  }

  updateStatus(id, status) {
    const validStatuses = Object.values(STATUS);
    if (!validStatuses.includes(status)) {
      throw new ValidationError(`Status tidak valid: ${status}`);
    }
    const updated = this.repo.update(id, { status });
    if (!updated) {
      throw new NotFoundError(`Pengajuan dengan id ${id} tidak ditemukan`);
    }
    return updated;
  }

  validate(input) {
    if (!input.nim || typeof input.nim !== "string") {
      throw new ValidationError("nim wajib diisi");
    }
    if (!Number.isFinite(input.ipk) || input.ipk < 0 || input.ipk > 4) {
      throw new ValidationError("ipk wajib berupa angka antara 0 dan 4");
    }
    if (!Number.isFinite(input.penghasilanOrtu) || input.penghasilanOrtu < 0) {
      throw new ValidationError("penghasilanOrtu wajib berupa angka >= 0");
    }
    this.validateDokumen(input.dokumen);
  }

  validateDokumen(dokumen) {
    if (!dokumen) {
      throw new ValidationError("dokumen KHS wajib diunggah");
    }
    if (dokumen.mimetype !== "application/pdf") {
      throw new ValidationError("dokumen KHS harus berformat PDF");
    }
    if (dokumen.ukuran > DOKUMEN_UKURAN_MAKS) {
      throw new ValidationError("ukuran dokumen KHS maksimal 2 MB");
    }
  }
}

module.exports = PengajuanService;
