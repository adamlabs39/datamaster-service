import TindakanRepository from "../repositories/tindakan-repository.js";
import TindakanValidation from "../validations/tindakan-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";

export default class TindakanService {
  // Create a new Tindakan
  static async createTindakan(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      TindakanValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Tindakan
      await TindakanRepository.addTindakan(data);
      return successResponse("Tindakan berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Tindakan by UUID
  static async updateTindakan(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      TindakanValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Tindakan
      await TindakanRepository.updateTindakan(uuid, data);
      return successResponse("Tindakan berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Tindakan
  static async exportTindakan() {
    try {
      const result = await TindakanRepository.exportTindakan();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Tindakan
  static async importTindakan(file) {
    try {
      await TindakanRepository.importTindakan(file);
      return successResponse("Import data berhasil");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Tindakan
  static async getAllTindakan(page, pageSize) {
    try {
      const result = await TindakanRepository.getAllTindakan(page, pageSize);
      return successResponse("Tindakan berhasil didapatkan!", {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
        tindakanList: result.tindakanList,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Tindakan
  static async getAllTindakanAktif() {
    try {
      const result = await TindakanRepository.getAllTindakanAktif();
      return successResponse("Tindakan berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Tindakan by UUID
  static async getTindakanById(uuid) {
    try {
      const tindakan = await TindakanRepository.findTindakan(uuid);
      return successResponse("Tindakan berhasil didapatkan!", tindakan);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async searchTindakan(query) {
    try {
      const tindakan = await TindakanRepository.searchTindakan(query);
      return successResponse("Tindakan berhasil didapatkan!", tindakan);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Tindakan by UUID
  static async deleteTindakan(uuid) {
    try {
      await TindakanRepository.deleteTindakan(uuid);
      return successResponse("Tindakan berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
