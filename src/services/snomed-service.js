import SNOMEDRepository from "../repositories/snomed-repository.js";
import SNOMEDValidation from "../validations/snomed-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";

export default class SNOMEDService {
  // Create a new SNOMED
  static async createSNOMED(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      SNOMEDValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new SNOMED
      await SNOMEDRepository.addSNOMED(data);
      return successResponse("SNOMED berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a SNOMED by UUID
  static async updateSNOMED(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      SNOMEDValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing SNOMED
      await SNOMEDRepository.updateSNOMED(uuid, data);
      return successResponse("SNOMED berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all SNOMED
  static async getAllSNOMED(page, pageSize) {
    try {
      const result = await SNOMEDRepository.getAllSNOMED(page, pageSize);
      return successResponse("Kategori Ruangan berhasil didapatkan!", {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
        snomedList: result.snomedList,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
  // Get all SNOMED
  static async getAllSNOMEDAktif() {
    try {
      const result = await SNOMEDRepository.getAllSNOMEDAktif();
      return successResponse("Kategori Ruangan berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
  // Export all SNOMED
  static async exportSNOMED() {
    try {
      const result = await SNOMEDRepository.exportSNOMED();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all SNOMED
  static async importSNOMED(file) {
    try {
      // await SNOMEDRepository.importSNOMED(file);
      return successResponse("Import data berhasil");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a SNOMED by UUID
  static async getSNOMEDById(uuid) {
    try {
      const snomed = await SNOMEDRepository.findSNOMED(uuid);
      return successResponse("SNOMED berhasil didapatkan!", snomed);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a SNOMED by Name
  static async searchSNOMED(query) {
    try {
      const snomed = await SNOMEDRepository.searchSNOMED(query);
      return successResponse("SNOMED berhasil didapatkan!", snomed);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a SNOMED by UUID
  static async deleteSNOMED(uuid) {
    try {
      await SNOMEDRepository.deleteSNOMED(uuid);
      return successResponse("SNOMED berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
