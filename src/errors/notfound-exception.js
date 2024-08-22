export default class NotFoundException extends Error {
  constructor(message, statusCode) {
    super(message);
    this.message = "ID yang diminta tidak ditemukan";
    this.statusCode = 404;
  }
}
