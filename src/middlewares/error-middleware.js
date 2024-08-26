import { ZodError } from "zod";
import NotFoundException from "../errors/notfound-exception.js";
import ForbiddenException from "../errors/forbidden-exception.js";
import DatabaseException from "../errors/database-exception.js";
import ConflictException from "../errors/conflict-exception.js";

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
    response.status(422).json({
      // status: false,
      message: "Data gagal disimpan",
      errors: error.errors.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      })),
    });
  } else if (error instanceof ForbiddenException) {
    response.status(error.statusCode).json({
      status: false,
      message: error.message,
    });
  } else if (error instanceof ConflictException) {
    response.status(error.statusCode).json({
      message: error.message,
      errors: [{ type: "conflict", message: "Data sudah ada" }],
    });
  } else if (error instanceof NotFoundException) {
    response.status(404).json({
      // status: false,
      message: error.message,
      errors: [{ type: "not found", message: "Data tidak ditemukan" }],
    });
  } else if (error instanceof DatabaseException) {
    response.status(error.statusCode).json({
      status: false,
      message: error.message,
    });
  } else {
    // Untuk error yang tidak diketahui, kita kembalikan status 500
    response.status(500).json({
      message: "Internal Server Error",
      errors: [
        {
          type: "server error",
          message: "Terjadi kesalahan diserver. Silahkan coba lagi nanti...",
        },
      ],
      // Jika dalam mode development, kita bisa menambahkan stack trace
      // ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
  }
};

export { errorMiddleware };
