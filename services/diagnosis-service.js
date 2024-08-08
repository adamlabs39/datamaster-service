import ValidationException from "../errors/validation-exception.js";
import DiagnosisRepository from "../repositories/diagnosis-repository.js";
import DiagnosisValidation from "../validations/diagnosis-validation.js";
import ZodValidator from "../validations/validator.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";

export default class DiagnosisService {
  // Create a new Diagnosis
  static async createDiagnosis(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      DiagnosisValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Diagnosis
      await DiagnosisRepository.addDiagnosis(data);
      return successResponse("Diagnosis berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Diagnosis by UUID
  static async updateDiagnosis(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      DiagnosisValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Diagnosis
      await DiagnosisRepository.updateDiagnosis(uuid, data);
      return successResponse("Diagnosis berhasil diupdate!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Diagnosis
  static async getAllDiagnosis(page, pageSize) {
    try {
      const result = await DiagnosisRepository.getAllDiagnosis(page, pageSize);
      return successResponse(
        "Diagnosis berhasil didapatkan!",
        result.diagnosisList,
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
  // Get all Diagnosis
  static async getAllDiagnosisAktif() {
    try {
      const result = await DiagnosisRepository.getAllDiagnosisAktif();
      return successResponse("Diagnosis berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Diagnosis
  static async exportDiagnosis() {
    try {
      const result = await DiagnosisRepository.exportDiagnosis();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Diagnosis
  static async importDiagnosis(file) {
    try {
      await DiagnosisRepository.importDiagnosis(file);
      return successResponse("Import data berhasil");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Diagnosis by UUID
  static async getDiagnosisById(uuid) {
    try {
      const diagnosis = await DiagnosisRepository.findDiagnosis(uuid);
      return successResponse("Diagnosis berhasil didapatkan!", diagnosis);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Diagnosis by UUID
  static async searchDiagnosis(query, page, pageSize) {
    try {
      const result = await DiagnosisRepository.searchDiagnosis(
        query,
        page,
        pageSize
      );
      return successResponse(
        "Diagnosis berhasil didapatkan!",
        result.diagnosisList,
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

  // Delete a Diagnosis by UUID
  static async deleteDiagnosis(uuid) {
    try {
      await DiagnosisRepository.deleteDiagnosis(uuid);
      return successResponse("Diagnosis berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
