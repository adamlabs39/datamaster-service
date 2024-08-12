import PenjaminRepository from "../repositories/penjamin-repository.js";
import PenjaminValidation from "../validations/penjamin-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";

export default class PenjaminService {
  // Create a new Penjamin
  static async createPenjamin(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      PenjaminValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Penjamin
      await PenjaminRepository.addPenjamin(data);
      return successResponse("Penjamin berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Penjamin by UUID
  static async updatePenjamin(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      PenjaminValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Penjamin
      await PenjaminRepository.updatePenjamin(uuid, data);
      return successResponse("Penjamin berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Penjamin
  static async getAllPenjamin(page, pageSize) {
    try {
      const result = await PenjaminRepository.getAllPenjamin(page, pageSize);
      return successResponse(
        "Kategori Ruangan berhasil didapatkan!",
        result.penjaminList,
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
  // Get all Penjamin
  static async getAllPenjaminAktif() {
    try {
      const result = await PenjaminRepository.getAllPenjaminAktif();
      return successResponse("Kategori Ruangan berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Penjamin by UUID
  static async getPenjaminById(uuid) {
    try {
      const penjamin = await PenjaminRepository.findPenjamin(uuid);
      return successResponse("Penjamin berhasil didapatkan!", penjamin);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async getAllPenjaminAktif() {
    try {
      const penjaminList = await PenjaminRepository.getAllPenjaminAktif();
      return successResponse("Penjamin berhasil didapatkan!", penjaminList);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a Penjamin by Name
  static async searchPenjamin(query, page, pageSize) {
    try {
      const result = await PenjaminRepository.searchPenjamin(
        query,
        page,
        pageSize
      );
      return successResponse(
        "Penjamin berhasil didapatkan!",
        result.penjaminList,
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

  // Export all Penjamin
  static async exportPenjamin() {
    try {
      const result = await PenjaminRepository.exportPenjamin();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Penjamin
  static async importPenjamin(file) {
    try {
      await PenjaminRepository.importPenjamin(file);
      return successResponse("Import data berhasil");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Penjamin by UUID
  static async deletePenjamin(uuid) {
    try {
      await PenjaminRepository.deletePenjamin(uuid);
      return successResponse("Penjamin berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
