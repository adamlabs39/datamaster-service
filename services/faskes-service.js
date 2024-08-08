import FaskesValidation from "../validations/faskes-validation.js";
import FaskesRepository from "../repositories/faskes-repository.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";

export default class FaskesService {
  // Create a new Faskes
  static async createFaskes(data) {
    const validationResult = ZodValidator.validate(
      FaskesValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      await FaskesRepository.addFaskes(data);
      return successResponse("Faskes berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Faskes by UUID
  static async updateFaskes(uuid, data) {
    const validationResult = ZodValidator.validate(
      FaskesValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      await FaskesRepository.updateFaskes(uuid, data);
      return successResponse("Faskes berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Faskes
  static async getAllFaskes(page, pageSize) {
    try {
      const result = await FaskesRepository.getAllFaskes(page, pageSize);
      return successResponse("Faskes berhasil didapatkan!", result.faskesList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
  // Get all Faskes
  static async getAllFaskesAktif() {
    try {
      const result = await FaskesRepository.getAllFaskesAktif();
      return successResponse("Faskes berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Faskes by UUID
  static async getFaskesById(uuid) {
    try {
      const faskes = await FaskesRepository.findFaskes(uuid);

      return successResponse("Faskes ditemukan!", faskes);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Faskes
  static async exportFaskes() {
    try {
      const result = await FaskesRepository.exportFaskes();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Faskes
  static async importFaskes(file) {
    try {
      await FaskesRepository.importFaskes(file);
      return successResponse("Import data berhasil");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a Faskes by Name
  static async searchFaskes(query, page, pageSize) {
    try {
      const result = await FaskesRepository.searchFaskes(query, page, pageSize);

      return successResponse("Faskes berhasil didapatkan!", result.faskesList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Faskes by UUID
  static async deleteFaskes(uuid) {
    try {
      await FaskesRepository.deleteFaskes(uuid);
      return successResponse("Faskes berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async restoreFaskes(uuid) {
    try {
      const result = await FaskesRepository.restoreFaskes(uuid);
      return result;
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
