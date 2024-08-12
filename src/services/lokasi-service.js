import LokasiRepository from "../repositories/lokasi-repository.js";
import LokasiValidation from "../validations/lokasi-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";

export default class LokasiService {
  // Create a new Lokasi
  static async createLokasi(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      LokasiValidation.CREATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Lokasi
      await LokasiRepository.addLokasi(data);
      return successResponse("Lokasi berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Lokasi by UUID
  static async updateLokasi(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      LokasiValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Lokasi
      await LokasiRepository.updateLokasi(uuid, data);
      return successResponse("Lokasi berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Lokasi
  static async getAllLokasi(page, pageSize) {
    try {
      const result = await LokasiRepository.getAllLokasi(page, pageSize);
      return successResponse(
        "Kategori Ruangan berhasil didapatkan!",
        result.lokasiList,
        {
          currentPage: result.paginationInfo.currentPage,
          totalPages: result.paginationInfo.totalPages,
          limit: result.paginationInfo.limit,
          totalItems: result.totalItems,
        }
      );
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
  // Get all Lokasi
  static async getAllLokasiAktif() {
    try {
      const result = await LokasiRepository.getAllLokasiAktif();
      return successResponse("Kategori Ruangan berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Lokasi by UUID
  static async getLokasiById(uuid) {
    try {
      const lokasi = await LokasiRepository.findLokasi(uuid);
      return successResponse("Lokasi berhasil didapatkan!", lokasi);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Lokasi
  static async exportLokasi() {
    try {
      const result = await LokasiRepository.exportLokasi();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Lokasi
  static async importLokasi(file) {
    try {
      await LokasiRepository.importLokasi(file);
      return successResponse("Import data berhasil");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // search a Lokasi by name
  static async searchLokasi(query, page, pageSize) {
    try {
      const result = await LokasiRepository.searchLokasi(query, page, pageSize);
      return successResponse(
        "Kategori Ruangan berhasil didapatkan!",
        result.lokasiList,
        {
          currentPage: result.paginationInfo.currentPage,
          totalPages: result.paginationInfo.totalPages,
          limit: result.paginationInfo.limit,
          totalItems: result.totalItems,
        }
      );
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Lokasi by UUID
  static async deleteLokasi(uuid) {
    try {
      await LokasiRepository.deleteLokasi(uuid);
      return successResponse("Lokasi berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
