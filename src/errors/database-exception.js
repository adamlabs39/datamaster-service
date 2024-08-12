// DatabaseException.js
export default class DatabaseException extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = "DatabaseException";
    this.message = message;
    this.statusCode = statusCode;
  }
}
