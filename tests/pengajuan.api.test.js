const request = require("supertest");
const createApp = require("../src/app");

describe("API /api/v1/pengajuan", () => {
  const app = createApp();

  test("POST / membuat pengajuan baru dan mengembalikan 201", async () => {
    const res = await request(app)
      .post("/api/v1/pengajuan")
      .send({ nim: "254107060023", ipk: 3.6, penghasilanOrtu: 1800000 });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe("Menunggu Verifikasi");
  });

  test("POST / dengan NIM yang masih punya pengajuan Menunggu Verifikasi mengembalikan 409", async () => {
    const res = await request(app)
      .post("/api/v1/pengajuan")
      .send({ nim: "254107060023", ipk: 3.6, penghasilanOrtu: 1800000 });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/masih memiliki pengajuan/);
  });

  test("POST / dengan data tidak lengkap mengembalikan 400", async () => {
    const res = await request(app).post("/api/v1/pengajuan").send({ nim: "" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/nim wajib diisi/);
  });

  test("GET /:id yang tidak ada mengembalikan 404", async () => {
    const res = await request(app).get("/api/v1/pengajuan/PNG-0000");

    expect(res.status).toBe(404);
  });
});
