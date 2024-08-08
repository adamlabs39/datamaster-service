import RuanganRepository from "../repositories/ruangan-repository.js";
import RuanganValidation from "../validations/ruangan-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";

export default class RuanganService {
  // Create a new Ruangan
  static async createRuangan(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      RuanganValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Ruangan
      await RuanganRepository.addRuangan(data);
      return successResponse("Ruangan berhasil didapatkan!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Ruangan by UUID
  static async updateRuangan(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      RuanganValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Ruangan
      await RuanganRepository.updateRuangan(uuid, data);

      return successResponse("Ruangan berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Ruangan
  static async getAllRuangan(page, pageSize) {
    try {
      const result = await RuanganRepository.getAllRuangan(page, pageSize);
      return successResponse(
        "Ruangan berhasil didapatkan!",
        result.ruanganList,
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

  // Get all Ruangan
  static async getAllRuanganAktif() {
    try {
      const result = await RuanganRepository.getAllRuanganAktif();
      return successResponse("Ruangan berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Ruangan
  static async exportRuangan() {
    try {
      const result = await RuanganRepository.exportRuangan();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Ruangan
  static async importRuangan(file) {
    try {
      await RuanganRepository.importRuangan(file);
      return successResponse("Import data berhasil");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Ruangan by UUID
  static async getRuanganById(uuid) {
    try {
      const ruangan = await RuanganRepository.findRuangan(uuid);
      return successResponse("Ruangan berhasil didapatkan!", ruangan);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a Ruangan by Name
  static async searchRuangan(query) {
    try {
      const ruangan = await RuanganRepository.searchRuangan(query);
      return successResponse("Ruangan berhasil didapatkan!", ruangan);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Ruangan by UUID
  static async deleteRuangan(uuid) {
    try {
      await RuanganRepository.deleteRuangan(uuid);
      return successResponse("Ruangan berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
