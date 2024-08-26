export default class NotFoundException extends Error {
  constructor(message, statusCode) {
    super(message);
    this.message = "Data gagal ditampilkan";
    this.statusCode = 404;
  }
}
