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
npm start          
npm run lint        
npm test            
npm run build       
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

## Demo Singkat

Cara 1 — lewat browser (lebih enak buat demo 5 menit):

1. `npm start`, buka `http://localhost:3000` (otomatis ke halaman login)
2. Login sebagai **Mahasiswa** (isi NIM apa saja) → isi form di "Ajukan Beasiswa"
3. Cek hasilnya di "Riwayat Pengajuan" (status "Menunggu Verifikasi")
4. Klik "Keluar", login lagi sebagai **Admin Beasiswa** (isi username apa saja)
5. Di dashboard admin, ubah status pengajuan tadi lewat dropdown "Ubah Status"
6. Logout, login lagi sebagai mahasiswa yang sama → riwayat sudah update statusnya

Cara 2 — lewat curl/Postman (kalau mau tunjukin API-nya langsung):

1. `npm start`
2. `curl -X POST http://localhost:3000/api/v1/pengajuan -H "Content-Type: application/json" -d '{"nim":"254107060023","ipk":3.6,"penghasilanOrtu":1800000}'`
3. `curl http://localhost:3000/api/v1/pengajuan`
4. `curl -X PUT http://localhost:3000/api/v1/pengajuan/PNG-0001/status -H "Content-Type: application/json" -d '{"status":"Terverifikasi"}'`


## Status Implementasi
Branch ini berisi implementasi lengkap fitur Pengajuan Beasiswa (Pertemuan 14) sesuai SRS, siap direview dan di-merge ke `develop`.