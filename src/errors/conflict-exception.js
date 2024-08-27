// ForbiddenException.js
export default class ConflictException extends Error {
  constructor(message = "Data gagal disimpan", statusCode = 409) {
    super(message);
    this.message = message;
    this.statusCode = statusCode;
  }
}
