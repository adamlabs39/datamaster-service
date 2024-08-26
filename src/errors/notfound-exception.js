export default class NotFoundException extends Error {
  constructor(message, statusCode) {
    super(message);
    this.message = "Data tidak ditemukan";
    this.statusCode = 404;
  }
}
