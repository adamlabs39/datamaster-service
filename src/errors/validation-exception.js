// ValidationException.js
export default class ValidationException extends Error {
  constructor(message, errors, statusCode = 400) {
    super(message);
    this.name = "ValidationException";
    this.message = message;
    this.errors = errors;
    this.statusCode = statusCode;
  }
}
