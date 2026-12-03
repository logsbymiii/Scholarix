// Error handling sesuai materi Pertemuan 14: exception di-mapping ke HTTP code yang konsisten,
// bukan return error code manual (hindari catch-as-if, hindari throw string biasa).

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
    this.statusCode = 400;
  }
}

class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = "NotFoundError";
    this.statusCode = 404;
  }
}

module.exports = { ValidationError, NotFoundError };
