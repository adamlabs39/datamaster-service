import DokterRepository from "../repositories/dokter-repository.js";
import { parseData } from "../helpers/date-parsing.js";
import DokterValidation from "../validations/dokter-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";

export default class DokterService {
  // Create a new Dokter
  static async createDokter(data) {
    // // Fungsi untuk mengonversi data sesuai schema
    // const resultParsing = parseData(data);

    // // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      DokterValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Dokter
      await DokterRepository.addDokter(data);
      return successResponse("Dokter berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Dokter by UUID
  static async updateDokter(uuid, data) {
    // const resultParsing = parseData(data);

    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      DokterValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      await DokterRepository.updateDokter(uuid, data);
      return successResponse("Dokter berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Dokter
  static async getAllDokter(page, pageSize) {
    try {
      const result = await DokterRepository.getAllDokter(page, pageSize);
      return successResponse("Dokter berhasil didapatkan!", result.dokterList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Dokter
  static async exportDokter() {
    try {
      const result = await DokterRepository.exportDokter();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Dokter
  static async importDokter(file) {
    try {
      await DokterRepository.importDokter(file);
      return successResponse("Import data berhasil");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Dokter aktif
  static async getAllDokterAktif() {
    try {
      const result = await DokterRepository.getAllDokterAktif();
      return successResponse("Dokter berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Dokter by UUID
  static async getDokterById(uuid) {
    try {
      const dokter = await DokterRepository.findDokter(uuid);
      return successResponse("Dokter berhasil didapatkan!", dokter);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Dokter by UUID
  static async searchDokter(query, page, pageSize) {
    try {
      const result = await DokterRepository.searchDokter(query, page, pageSize);

      return successResponse("Dokter berhasil didapatkan!", result.dokterList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Dokter by UUID
  static async deleteDokter(uuid) {
    try {
      await DokterRepository.deleteDokter(uuid);
      return successResponse("Dokter berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
