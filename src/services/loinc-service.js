import LOINCRepository from "../repositories/loinc-repository.js";
import LOINCValidation from "../validations/loinc-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";

export default class LOINCService {
  // Create a new LOINC
  static async createLOINC(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      LOINCValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new LOINC
      await LOINCRepository.addLOINC(data);
      return successResponse("LOINC berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a LOINC by UUID
  static async updateLOINC(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      LOINCValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing LOINC
      await LOINCRepository.updateLOINC(uuid, data);
      return successResponse("LOINC berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all LOINC
  static async getAllLOINC(page, pageSize) {
    try {
      const result = await LOINCRepository.getAllLOINC(page, pageSize);
      return successResponse("LOINC berhasil didapatkan!", result.loincList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all LOINC
  static async exportLOINC() {
    try {
      const result = await LOINCRepository.exportLOINC();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all LOINC
  static async importLOINC(file) {
    try {
      await LOINCRepository.importLOINC(file);
      return successResponse("Import data berhasil");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all LOINC
  static async getAllLOINCAktif() {
    try {
      const result = await LOINCRepository.getAllLOINCAktif();
      return successResponse("LOINC berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a LOINC by UUID
  static async getLOINCById(uuid) {
    try {
      const loinc = await LOINCRepository.findLOINC(uuid);
      return successResponse("LOINC berhasil didapatkan!", loinc);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a LOINC by Name
  static async searchLOINC(query) {
    try {
      const loinc = await LOINCRepository.searchLOINC(query);
      return successResponse("LOINC berhasil didapatkan!", loinc);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a LOINC by UUID
  static async deleteLOINC(uuid) {
    try {
      await LOINCRepository.deleteLOINC(uuid);
      return successResponse("LOINC berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
