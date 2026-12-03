// Pola Repository (rekomendasi slide 9 Pertemuan 14): abstraksi akses data
// supaya nanti gampang diganti ke database beneran tanpa ubah Service/domain.
// Untuk tugas ini dipakai in-memory store (cukup buat demo + unit test).

class PengajuanRepository {
  constructor() {
    this.data = new Map();
    this.counter = 0;
  }

  nextId() {
    this.counter += 1;
    return `PNG-${String(this.counter).padStart(4, "0")}`;
  }

  save(pengajuan) {
    this.data.set(pengajuan.idPengajuan, pengajuan);
    return pengajuan;
  }

  findById(id) {
    return this.data.get(id) || null;
  }

  findAll({ status, nim } = {}) {
    let all = Array.from(this.data.values());
    if (status) all = all.filter((p) => p.status === status);
    if (nim) all = all.filter((p) => p.nim === nim);
    return all;
  }

  update(id, changes) {
    const existing = this.data.get(id);
    if (!existing) return null;
    const updated = Object.assign(existing, changes);
    this.data.set(id, updated);
    return updated;
  }

  clear() {
    this.data.clear();
    this.counter = 0;
  }
}

module.exports = PengajuanRepository;
