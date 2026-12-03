# Tugas RPL Pertemuan 14 — Implementasi Fitur Pengajuan Beasiswa

Helmi Mohammad Fajari / 254107060023 — D4 Sistem Informasi Bisnis, Polinema

## Fitur yang Diimplementasikan

Fitur **Pengajuan Beasiswa** dari SRS 'Pengajuan Beasiswa' (FR-02, FR-04, FR-05):
mahasiswa mengisi formulir pengajuan, sistem memeriksa kelengkapan isian, lalu
mengirim pengajuan dengan status awal "Menunggu Verifikasi".

## Struktur Proyek

```
src/
  models/          entitas domain (Pengajuan)
  repositories/     akses data (pola Repository, in-memory untuk tugas ini)
  services/         logika bisnis (pola Service)
  controllers/      handler HTTP
  routes/           definisi endpoint
  app.js            entry point + error handling terpusat
tests/              unit test (Jest) + test API (Supertest)
docs/API.md         dokumentasi endpoint
.github/workflows/  CI pipeline (lint + test + build)
```

## Cara Menjalankan

```bash
npm install
npm start          # jalankan server di port 3000
npm run lint        # cek gaya kode
npm test            # jalankan unit test
npm run build       # cek build
```

## Alur Kerja (Branch & PR)

Dikerjakan di branch `feature/pengajuan-beasiswa`, lalu di-PR ke `develop`
sesuai strategi GitFlow sederhana di materi Pertemuan 14.

## Halaman Web (Multi-role)

Ada 2 role sesuai aktor di UCD 'Pengajuan Beasiswa' (Mahasiswa & Admin Beasiswa).
Login di `login.html` hanya **simulasi di sisi client** (localStorage, tanpa
password/session server) — cukup buat mendemonstrasikan alur per-role, bukan
mekanisme keamanan sungguhan.

| Halaman | Role | Fungsi |
|---|---|---|
| `login.html` | - | Pilih masuk sebagai Mahasiswa (isi NIM) atau Admin (isi username) |
| `mahasiswa/dashboard.html` | Mahasiswa | Ringkasan jumlah pengajuan & statusnya |
| `mahasiswa/ajukan.html` | Mahasiswa | Form kirim pengajuan beasiswa (FR-02, FR-04, FR-05) |
| `mahasiswa/riwayat.html` | Mahasiswa | Riwayat pengajuan milik NIM yang login |
| `admin/dashboard.html` | Admin | Lihat semua pengajuan + ubah status (verifikasi/seleksi) |
