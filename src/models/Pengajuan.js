// Entitas Pengajuan - diturunkan dari diagram kelas inti & ERD Pertemuan 12
// Atribut mengikuti SRS 'Pengajuan Beasiswa' (FR-02, FR-04, FR-05).

const STATUS = Object.freeze({
  MENUNGGU_VERIFIKASI: "Menunggu Verifikasi",
  TERVERIFIKASI: "Terverifikasi",
  DITOLAK: "Ditolak",
  LULUS_SELEKSI: "Lulus Seleksi",
});

class Pengajuan {
  constructor({ idPengajuan, nim, tanggalAjuan, status, ipk, penghasilanOrtu, dokumen }) {
    this.idPengajuan = idPengajuan;
    this.nim = nim;
    this.tanggalAjuan = tanggalAjuan;
    this.status = status;
    this.ipk = ipk;
    this.penghasilanOrtu = penghasilanOrtu;
    // Dokumen pendukung (KHS): { namaAsli, namaFile, ukuran }
    this.dokumen = dokumen;
  }
}

module.exports = { Pengajuan, STATUS };
