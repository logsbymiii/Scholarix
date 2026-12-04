# API Documentation — Fitur Pengajuan Beasiswa

Base URL: `/api/v1/pengajuan`

Mengimplementasikan FR-02 (mengisi formulir pengajuan), FR-04 (cek kelengkapan isian),
dan FR-05 (mengirim pengajuan dengan status awal "Menunggu Verifikasi") dari SRS
'Pengajuan Beasiswa'.

## 1. Buat Pengajuan Baru

`POST /api/v1/pengajuan`

Request berupa `multipart/form-data` (karena melampirkan dokumen KHS):

| Field | Tipe | Keterangan |
|---|---|---|
| `nim` | text | wajib |
| `ipk` | text (angka) | wajib, 0-4, dan harus di atas 3.50 |
| `penghasilanOrtu` | text (angka) | wajib, >= 0 |
| `dokumen` | file | wajib, dokumen KHS/transkrip berformat PDF, maksimal 2 MB |

Response `201 Created`:

```json
{
  "idPengajuan": "PNG-0001",
  "nim": "254107060023",
  "tanggalAjuan": "2026-12-03T07:30:00.000Z",
  "status": "Menunggu Verifikasi",
  "ipk": 3.6,
  "penghasilanOrtu": 1800000,
  "dokumen": { "namaAsli": "khs.pdf", "namaFile": "1733300000000-a1b2c3d4e5f6.pdf", "ukuran": 52311 }
}
```

Response `400 Bad Request` (validasi gagal):

```json
{ "error": "nim wajib diisi" }
```

Response `400 Bad Request` juga dikembalikan jika dokumen KHS tidak dilampirkan,
bukan PDF, atau lebih dari 2 MB:

```json
{ "error": "dokumen KHS wajib diunggah" }
```

Response `400 Bad Request` juga dikembalikan jika IPK tidak memenuhi syarat
kelayakan beasiswa (harus **di atas 3.50**, jadi IPK 3.50 sendiri ditolak):

```json
{ "error": "IPK harus di atas 3.50 untuk mengajukan beasiswa (IPK kamu: 3.2)" }
```

Response `409 Conflict` (NIM yang sama masih punya pengajuan berstatus
"Menunggu Verifikasi"; baru boleh mengajukan lagi setelah diproses admin):

```json
{ "error": "NIM 254107060023 masih memiliki pengajuan yang menunggu verifikasi (PNG-0001)" }
```

## 2. Lihat Detail Pengajuan

`GET /api/v1/pengajuan/{id}`

Response `200 OK`: data pengajuan (format sama seperti di atas).
Response `404 Not Found` jika id tidak ada.

## 2b. Lihat Dokumen KHS

`GET /api/v1/pengajuan/{id}/dokumen`

Response `200 OK`: file PDF yang diunggah (ditampilkan inline di browser).
Response `404 Not Found` jika id atau dokumen tidak ada.

## 3. Daftar Pengajuan (dengan filter status dan/atau nim, opsional)

`GET /api/v1/pengajuan?status=Menunggu%20Verifikasi`
`GET /api/v1/pengajuan?nim=254107060023` (dipakai halaman Riwayat & Dashboard Mahasiswa)

Response `200 OK`: array data pengajuan yang cocok dengan filter (atau semua data
jika tanpa query `status`/`nim`). Kedua filter bisa dipakai bersamaan.

## 4. Ubah Status Pengajuan (hasil verifikasi/seleksi)

`PUT /api/v1/pengajuan/{id}/status`

Request body:

```json
{ "status": "Terverifikasi" }
```

Nilai `status` yang valid: `Menunggu Verifikasi`, `Terverifikasi`, `Ditolak`,
`Lulus Seleksi`.

Response `200 OK`: data pengajuan setelah diupdate.
Response `400 Bad Request` jika status tidak dikenal.
Response `404 Not Found` jika id tidak ada.

## Error Handling

Semua error dipetakan ke response JSON konsisten `{ "error": "<pesan>" }` dengan
HTTP status code sesuai jenis error (400 untuk validasi, 404 untuk data tidak
ditemukan, 409 untuk pengajuan dobel, 500 untuk error server lain).
