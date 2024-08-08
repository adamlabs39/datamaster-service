import KategoriRuanganRepository from "../repositories/kategori_ruangan-repository.js";
import KategoriRuanganValidation from "../validations/kategori_ruangan-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";

export default class KategoriRuanganService {
  // Create a new KategoriRuangan
  static async createKategoriRuangan(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      KategoriRuanganValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new KategoriRuangan
      await KategoriRuanganRepository.addKategoriRuangan(data);
      return successResponse("Kategori Ruangan berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a KategoriRuangan by UUID
  static async updateKategoriRuangan(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      KategoriRuanganValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing KategoriRuangan
      await KategoriRuanganRepository.updateKategoriRuangan(uuid, data);

      return successResponse("Kategori Ruangan berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all KategoriRuangan
  static async getAllKategoriRuangan(page, pageSize) {
    try {
      const result = await KategoriRuanganRepository.getAllKategoriRuangan(
        page,
        pageSize
      );
      return successResponse(
        "Kategori Ruangan berhasil didapatkan!",
        result.kategoriRuanganList,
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

  // Get all KategoriRuangan
  static async getAllKategoriRuanganAktif() {
    try {
      const result =
        await KategoriRuanganRepository.getAllKategoriRuanganAktif();
      return successResponse("Kategori Ruangan berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all KategoriRuangan
  static async exportKategoriRuangan() {
    try {
      const result = await KategoriRuanganRepository.exportKategoriRuangan();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all KategoriRuangan
  static async importKategoriRuangan(file) {
    try {
      await KategoriRuanganRepository.importKategoriRuangan(file);
      return successResponse("Import data berhasil");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a KategoriRuangan by UUID
  static async getKategoriRuanganById(uuid) {
    try {
      const kategoriRuangan =
        await KategoriRuanganRepository.findKategoriRuangan(uuid);
      return successResponse(
        "Kategori Ruangan berhasil didapatkan!",
        kategoriRuangan
      );
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a Faskes by Name
  static async searchKategoriRuangan(query, page, pageSize) {
    try {
      const result = await KategoriRuanganRepository.searchKategoriRuangan(
        query,
        page,
        pageSize
      );
      return successResponse(
        "Kategori Ruangan berhasil didapatkan!",
        result.kategoriRuanganList,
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

  // Delete a KategoriRuangan by UUID
  static async deleteKategoriRuangan(uuid) {
    try {
      await KategoriRuanganRepository.deleteKategoriRuangan(uuid);
      return successResponse("Kategori Ruangan berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
