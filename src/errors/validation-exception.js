// ValidationException.js
export default class ValidationException extends Error {
  constructor(message, errors, statusCode = 422) {
    super(message);
    // this.name = "ValidationException";
    this.message = "Data tidak dapat diproses";
    this.errors = errors;
    this.statusCode = statusCode;
  }
}
