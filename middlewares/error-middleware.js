import { ZodError } from "zod";
import NotFoundException from "../errors/notfound-exception.js";
import ForbiddenException from "../errors/forbidden-exception.js";
import DatabaseException from "../errors/database-exception.js";

/**
 * Error middleware ini akan digunakan untuk menangani berbagai error yang
 * terjadi pada aplikasi
 *
 * @param {Error} error - Error yang ditangkap
 * @param {import('express').Request} request - Express Request object
 * @param {import('express').Response} response - Express Response object
 * @param {import('express').NextFunction} next - Express NextFunction
 */
const errorMiddleware = (error, request, response, next) => {
  // console.error("Error:", error);

  if (error instanceof ZodError) {
    response.status(400).json({
      status: "error",
      message: "Validation failed",
      errors: error.errors.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      })),
    });
  } else if (error instanceof ForbiddenException) {
    response.status(error.statusCode).json({
      status: "error",
      message: error.message,
    });
  } else if (error instanceof NotFoundException) {
    response.status(error.statusCode).json({
      status: "error",
      message: error.message,
    });
  } else if (error instanceof DatabaseException) {
    response.status(error.statusCode).json({
      status: "error",
      message: error.message,
    });
  } else {
    // Untuk error yang tidak diketahui, kita kembalikan status 500
    response.status(500).json({
      status: "error",
      message: "Internal Server Error",
      // Jika dalam mode development, kita bisa menambahkan stack trace
      // ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
  }
};

export { errorMiddleware };
