import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import AntrianPoliValidation from "../validations/antrian_poli-validation.js";
import AntrianPoliRepository from "../repositories/antrian_poli-repository.js";

export default class AntrianPoliService {
  // Create a new AntrianPoli
  static async createAntrianPoli(data) {
    const validationResult = ZodValidator.validate(
      AntrianPoliValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      await AntrianPoliRepository.addAntrianPoli(data);
      return successResponse("Antrian Poli berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a AntrianPoli by UUID
  static async updateAntrianPoli(uuid, data) {
    const validationResult = ZodValidator.validate(
      AntrianPoliValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      await AntrianPoliRepository.updateAntrianPoli(uuid, data);
      return successResponse("Antrian Poli berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all AntrianPoli
  static async getAllAntrianPoli(page, pageSize) {
    try {
      const pages = Number(page) || 1;
      const limit = Number(pageSize) || 10;

      const result = await AntrianPoliRepository.getAllAntrianPoli(
        pages,
        limit
      );
      return successResponse(
        "Antrian Poli berhasil didapatkan!",
        result.AntrianPoliList,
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
  // Get all AntrianPoli
  static async getAllAntrianPoliAktif() {
    try {
      const result = await AntrianPoliRepository.getAllAntrianPoliAktif();
      return successResponse("Antrian Poli berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a AntrianPoli by UUID
  static async getAntrianPoliById(uuid) {
    try {
      const AntrianPoli = await AntrianPoliRepository.findAntrianPoli(uuid);

      return successResponse("Antrian Poli ditemukan!", AntrianPoli);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all AntrianPoli
  static async exportAntrianPoli() {
    try {
      const result = await AntrianPoliRepository.exportAntrianPoli();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async importAntrianPoli(filePath) {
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
          error.push("Kode AntrianPoli Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!nama || nama == undefined) {
          error.push("Nama AntrianPoli Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status AntrianPoli Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({ code: kode, name: nama, status: status });
      }
      // }

      if (error.length > 0) {
        return {
          success: false,
          message: "Import data gagal",
          totalError: error.length,
          errors: error,
        };
      }
    } catch (error) {
      throw new Error(`DatabaseException: ${error.message}`);
    }

    let dataValidZod = [];

    for (let i = 0; i < dataValid.length; i++) {
      const validationResult = ZodValidator.validate(
        AntrianPoliValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await AntrianPoliRepository.addAntrianPoli(dataValidZod[i]);
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse("Data berhasil diimport!");
    } catch (error) {
      // console.log(error);
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a AntrianPoli by Name
  static async searchAntrianPoli(query, page, pageSize) {
    try {
      const pages = Number(page) || 1;
      const limit = Number(pageSize) || 10;
      const result = await AntrianPoliRepository.searchAntrianPoli(
        query,
        pages,
        limit
      );

      return successResponse(
        "Antrian Poli berhasil didapatkan!",
        result.antrianPoliList,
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

  // Delete a AntrianPoli by UUID
  static async deleteAntrianPoli(uuid) {
    try {
      await AntrianPoliRepository.deleteAntrianPoli(uuid);
      return successResponse("Antrian Poli berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async restoreAntrianPoli(uuid) {
    try {
      const result = await AntrianPoliRepository.restoreAntrianPoli(uuid);
      return result;
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
