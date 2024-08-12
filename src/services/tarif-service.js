import TarifRepository from "../repositories/tarif-repository.js";
import TarifValidation from "../validations/tarif-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";

export default class TarifService {
  // Create a new Tarif
  static async createTarif(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      TarifValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Tarif
      await TarifRepository.addTarif(data);
      return successResponse("Tarif berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  // Update a Tarif by UUID
  static async updateTarif(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      TarifValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Tarif
      await TarifRepository.updateTarif(uuid, data);

      return successResponse("Tarif berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  // Get all Tarif
  static async getAllTarif(page, pageSize) {
    try {
      const result = await TarifRepository.getAllTarif(page, pageSize);
      return successResponse("Tarif berhasil didapatkan!", {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
        tarifList: result.tarifList,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
  // Get all Tarif
  static async getAllTarifAktif() {
    try {
      const result = await TarifRepository.getAllTarifAktif();
      return successResponse("Tarif berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Tarif
  static async exportTarif() {
    try {
      const result = await TarifRepository.exportTarif();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Tarif
  static async importTarif(file) {
    try {
      await TarifRepository.importTarif(file);
      return successResponse("Import data berhasil");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Tarif by UUID
  static async getTarifById(uuid) {
    try {
      const tarif = await TarifRepository.findTarif(uuid);
      return successResponse("Tarif berhasil didapatkan!", tarif);
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  static async searchTarif(query) {
    try {
      const tarif = await TarifRepository.searchTarif(query);
      return successResponse("Tarif berhasil didapatkan!", tarif);
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  // Delete a Tarif by UUID
  static async deleteTarif(uuid) {
    try {
      await TarifRepository.deleteTarif(uuid);
      return successResponse("Tarif berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }
}
