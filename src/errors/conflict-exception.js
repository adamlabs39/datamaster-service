// ForbiddenException.js
export default class ConflictException extends Error {
  constructor(message, statusCode = 409) {
    super(message);
    this.message = "Data gagal disimpan";
    this.statusCode = statusCode;
  }
}
