const PengajuanRepository = require("../src/repositories/PengajuanRepository");
const PengajuanService = require("../src/services/PengajuanService");
const { STATUS } = require("../src/models/Pengajuan");

describe("PengajuanService", () => {
  let repo;
  let service;

  beforeEach(() => {
    repo = new PengajuanRepository();
    service = new PengajuanService(repo);
  });

  test("createPengajuan: input valid menghasilkan status Menunggu Verifikasi", () => {
    // Arrange
    const input = { nim: "254107060023", ipk: 3.6, penghasilanOrtu: 2000000 };

    // Act
    const result = service.createPengajuan(input);

    // Assert
    expect(result.status).toBe(STATUS.MENUNGGU_VERIFIKASI);
    expect(result.idPengajuan).toMatch(/^PNG-\d{4}$/);
    expect(result.nim).toBe("254107060023");
  });

  test("createPengajuan: nim kosong harus ditolak (ValidationError)", () => {
    const input = { nim: "", ipk: 3.6, penghasilanOrtu: 2000000 };

    expect(() => service.createPengajuan(input)).toThrow("nim wajib diisi");
  });

  test("createPengajuan: ipk di luar rentang 0-4 harus ditolak", () => {
    const input = { nim: "254107060023", ipk: 4.5, penghasilanOrtu: 2000000 };

    expect(() => service.createPengajuan(input)).toThrow(/ipk wajib/);
  });

  test("createPengajuan: IPK 3.50 ke bawah tidak memenuhi syarat dan ditolak", () => {
    const batas = { nim: "254107060023", ipk: 3.5, penghasilanOrtu: 2000000 };
    const dibawah = { nim: "254107060024", ipk: 3.2, penghasilanOrtu: 2000000 };

    expect(() => service.createPengajuan(batas)).toThrow(/IPK harus di atas 3.50/);
    expect(() => service.createPengajuan(dibawah)).toThrow(/IPK harus di atas 3.50/);
  });

  test("createPengajuan: IPK tepat di atas 3.50 (3.51) memenuhi syarat", () => {
    const result = service.createPengajuan({ nim: "254107060023", ipk: 3.51, penghasilanOrtu: 2000000 });

    expect(result.status).toBe(STATUS.MENUNGGU_VERIFIKASI);
  });

  test("getPengajuanById: id tidak ditemukan melempar NotFoundError", () => {
    expect(() => service.getPengajuanById("PNG-9999")).toThrow(/tidak ditemukan/);
  });

  test("getPengajuanById: mengembalikan data yang sesuai setelah dibuat", () => {
    const created = service.createPengajuan({ nim: "254107060099", ipk: 3.8, penghasilanOrtu: 1500000 });

    const found = service.getPengajuanById(created.idPengajuan);

    expect(found).toEqual(created);
  });

  test("listPengajuan: filter by status hanya mengembalikan yang cocok", () => {
    const p1 = service.createPengajuan({ nim: "254107060001", ipk: 3.6, penghasilanOrtu: 1000000 });
    service.createPengajuan({ nim: "254107060002", ipk: 3.7, penghasilanOrtu: 1200000 });
    service.updateStatus(p1.idPengajuan, STATUS.TERVERIFIKASI);

    const hasil = service.listPengajuan({ status: STATUS.TERVERIFIKASI });

    expect(hasil).toHaveLength(1);
    expect(hasil[0].idPengajuan).toBe(p1.idPengajuan);
  });

  test("updateStatus: status tidak valid ditolak", () => {
    const created = service.createPengajuan({ nim: "254107060003", ipk: 3.6, penghasilanOrtu: 900000 });

    expect(() => service.updateStatus(created.idPengajuan, "StatusNgasal")).toThrow(/Status tidak valid/);
  });

  test("createPengajuan: NIM yang masih punya pengajuan Menunggu Verifikasi ditolak (ConflictError)", () => {
    const input = { nim: "254107060023", ipk: 3.6, penghasilanOrtu: 1800000 };
    service.createPengajuan(input);

    expect(() => service.createPengajuan(input)).toThrow(/masih memiliki pengajuan/);
  });

  test("createPengajuan: boleh mengajukan lagi setelah pengajuan sebelumnya diproses admin", () => {
    const input = { nim: "254107060023", ipk: 3.6, penghasilanOrtu: 1800000 };
    const pertama = service.createPengajuan(input);
    service.updateStatus(pertama.idPengajuan, STATUS.DITOLAK);

    const kedua = service.createPengajuan(input);

    expect(kedua.idPengajuan).not.toBe(pertama.idPengajuan);
    expect(kedua.status).toBe(STATUS.MENUNGGU_VERIFIKASI);
  });

  test("listPengajuan: filter by nim hanya mengembalikan milik mahasiswa itu (untuk halaman Riwayat)", () => {
    const punyaku = service.createPengajuan({ nim: "254107060023", ipk: 3.6, penghasilanOrtu: 1800000 });
    service.createPengajuan({ nim: "254107060099", ipk: 3.7, penghasilanOrtu: 1000000 });

    const hasil = service.listPengajuan({ nim: "254107060023" });

    expect(hasil).toHaveLength(1);
    expect(hasil[0].idPengajuan).toBe(punyaku.idPengajuan);
  });
});
