import FaskesValidation from "../validations/faskes-validation.js";
import FaskesRepository from "../repositories/faskes-repository.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";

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
      console.log(faskes);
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
      const pages = Number(page) || 1;
      const limit = Number(pageSize) || 10;
      const result = await FaskesRepository.getAllFaskes(pages, limit);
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

  static async importFaskes(filePath) {
    let dataValid = [];
    let error = [];

    try {
      // Membaca file dari disk
      const fileBuffer = await fs.readFile(filePath);

      // Mengurai file Excel yang diterima sebagai buffer
      const data = xlsx.parse(fileBuffer);

      // check banyak sheet
      // for (let s = 0; s < data.length; s++) {
      // check data sheet 0
      for (let i = 1; i < data[0].data.length; i++) {
        const no = data[0].data[i][0];
        const kode = data[0].data[i][1];
        const nama = data[0].data[i][2];
        const status = data[0].data[i][3];

        // validate data
        if (!kode || kode == undefined) {
          error.push("Kode Faskes Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!nama || nama == undefined) {
          error.push("Nama Faskes Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Faskes Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({ code: kode, name: nama, status: status });
      }
      // }

      if (error.length > 0) {
        return {
          success: false,
          message: "Import data gagal",
          total_error: error.length,
          errors: error,
        };
      }
    } catch (error) {
      throw new Error(`DatabaseException: ${error.message}`);
    }

    let dataValidZod = [];

    for (let i = 0; i < dataValid.length; i++) {
      const validationResult = ZodValidator.validate(
        FaskesValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await FaskesRepository.addFaskes(dataValidZod[i]);
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse("Data berhasil diimport!");
    } catch (error) {
      // console.log(error);
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a Faskes by Name
  static async searchFaskes(query, page, pageSize) {
    try {
      const pages = Number(page) || 1;
      const limit = Number(pageSize) || 10;
      const result = await FaskesRepository.searchFaskes(query, pages, limit);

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
