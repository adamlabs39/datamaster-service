export default class NotFoundException extends Error {
  constructor(message = "Data gagal ditampilkan", statusCode = 404) {
    super(message);
    this.message = message;
    this.statusCode = statusCode;
  }
}
