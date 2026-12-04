const fs = require("fs");
const os = require("os");
const path = require("path");
const request = require("supertest");
const createApp = require("../src/app");

const PDF = Buffer.from("%PDF-1.4 contoh KHS");

// Helper: kirim pengajuan sebagai multipart/form-data (field "dokumen" = file KHS)
function kirimPengajuan(app, { nim = "254107060023", ipk = "3.6", penghasilanOrtu = "1800000", file = PDF, filename = "khs.pdf", contentType = "application/pdf" } = {}) {
  const req = request(app)
    .post("/api/v1/pengajuan")
    .field("nim", nim)
    .field("ipk", ipk)
    .field("penghasilanOrtu", penghasilanOrtu);
  return file ? req.attach("dokumen", file, { filename, contentType }) : req;
}

describe("API /api/v1/pengajuan", () => {
  let app;
  let uploadDir;

  beforeAll(() => {
    uploadDir = fs.mkdtempSync(path.join(os.tmpdir(), "uploads-test-"));
    app = createApp({ uploadDir });
  });

  afterAll(() => {
    fs.rmSync(uploadDir, { recursive: true, force: true });
  });

  test("POST / membuat pengajuan baru + dokumen KHS dan mengembalikan 201", async () => {
    const res = await kirimPengajuan(app);

    expect(res.status).toBe(201);
    expect(res.body.status).toBe("Menunggu Verifikasi");
    expect(res.body.dokumen.namaAsli).toBe("khs.pdf");
  });

  test("GET /:id/dokumen mengembalikan file PDF yang diunggah", async () => {
    const res = await request(app).get("/api/v1/pengajuan/PNG-0001/dokumen");

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/application\/pdf/);
  });

  test("POST / dengan NIM yang masih punya pengajuan Menunggu Verifikasi mengembalikan 409", async () => {
    const res = await kirimPengajuan(app);

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/masih memiliki pengajuan/);
  });

  test("POST / tanpa dokumen KHS mengembalikan 400", async () => {
    const res = await kirimPengajuan(app, { nim: "254107060050", file: null });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/dokumen KHS wajib diunggah/);
  });

  test("POST / dengan dokumen bukan PDF mengembalikan 400", async () => {
    const res = await kirimPengajuan(app, {
      nim: "254107060051",
      file: Buffer.from("bukan pdf"),
      filename: "foto.png",
      contentType: "image/png",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/harus berformat PDF/);
  });

  test("POST / dengan dokumen lebih dari 2 MB mengembalikan 400", async () => {
    const res = await kirimPengajuan(app, {
      nim: "254107060052",
      file: Buffer.alloc(2 * 1024 * 1024 + 1),
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/maksimal 2 MB/);
  });

  test("POST / dengan IPK 3.50 ke bawah mengembalikan 400", async () => {
    const res = await kirimPengajuan(app, { nim: "254107060053", ipk: "3.5" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/IPK harus di atas 3.50/);
  });

  test("POST / dengan data tidak lengkap mengembalikan 400", async () => {
    const res = await kirimPengajuan(app, { nim: "" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/nim wajib diisi/);
  });

  test("GET /:id yang tidak ada mengembalikan 404", async () => {
    const res = await request(app).get("/api/v1/pengajuan/PNG-0000");

    expect(res.status).toBe(404);
  });
});
