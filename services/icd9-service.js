import ICD9Repository from "../repositories/icd9-repository.js";
import ICD9Validation from "../validations/icd9-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";

export default class ICD9Service {
  // Create a new ICD9
  static async createICD9(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(ICD9Validation.CREATE, data);

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new ICD9
      const newICD9 = await ICD9Repository.addICD9(data);
      return successResponse("ICD9 berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a ICD9 by UUID
  static async updateICD9(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(ICD9Validation.UPDATE, data);

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }
    try {
      // Update the existing ICD9
      await ICD9Repository.updateICD9(uuid, data);
      return successResponse("ICD9 berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all ICD9
  static async getAllICD9(page, pageSize) {
    try {
      const result = await ICD9Repository.getAllICD9(page, pageSize);
      return successResponse("ICD9 berhasil didapatkan!", result.icd9List, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

   // Export all ICD9
   static async exportICD9() {
    try {
      const result = await ICD9Repository.exportICD9();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all ICD9
  static async importICD9(file) {
    try {
      await ICD9Repository.importICD9(file);
      return successResponse("Import data berhasil");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all ICD9
  static async getAllICD9Aktif() {
    try {
      const result = await ICD9Repository.getAllICD9Aktif();
      // return result;
      return successResponse("ICD9 berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a ICD9 by UUID
  static async getICD9ById(uuid) {
    try {
      const icd9 = await ICD9Repository.findICD9(uuid);
      return successResponse("ICD9 berhasil didapatkan!", icd9);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a ICD9 by Name
  static async searchICD9(query, page, pageSize) {
    try {
      const result = await ICD9Repository.searchICD9(query, page, pageSize);

      return successResponse("ICD9 berhasil didapatkan!", result.icd9List, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a ICD9 by UUID
  static async deleteICD9(uuid) {
    try {
      await ICD9Repository.deleteICD9(uuid);
      return successResponse("ICD9 berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
