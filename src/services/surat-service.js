import SuratRepository from "../repositories/surat-repository.js";
import SuratValidation from "../validations/surat-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";

export default class SuratService {
  // Create a new Surat
  static async createSurat(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      SuratValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Surat
      await SuratRepository.addSurat(data);
      return successResponse("Surat berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Surat by UUID
  static async updateSurat(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      SuratValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Surat
      await SuratRepository.updateSurat(uuid, data);

      return successResponse("Surat berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Surat
  static async getAllSurat(page, pageSize) {
    try {
      const result = await SuratRepository.getAllSurat(page, pageSize);
      return successResponse("Surat berhasil didapatkan!", {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
        suratList: result.suratList,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
  // Get all Surat
  static async getAllSuratAktif() {
    try {
      const result = await SuratRepository.getAllSuratAktif();
      return successResponse("Surat berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Surat
  static async exportSurat() {
    try {
      const result = await SuratRepository.exportSurat();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Surat
  static async importSurat(file) {
    try {
      await SuratRepository.importSurat(file);
      return successResponse("Import data berhasil");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Surat by UUID
  static async getSuratById(uuid) {
    try {
      const surat = await SuratRepository.findSurat(uuid);
      return successResponse("Surat berhasil didapatkan!", surat);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async searchSurat(query) {
    try {
      const surat = await SuratRepository.searchSurat(query);
      return successResponse("Surat berhasil didapatkan!", surat);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Surat by UUID
  static async deleteSurat(uuid) {
    try {
      await SuratRepository.deleteSurat(uuid);
      return successResponse("Surat berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
