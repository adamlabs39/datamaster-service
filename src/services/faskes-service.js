import FaskesValidation from "../validations/faskes-validation.js";
import FaskesRepository from "../repositories/faskes-repository.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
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
      throw new ValidationException({ error: validationResult.errors });
    }
    await FaskesRepository.addFaskes(data);
    return successResponse("Data berhasil disimpan");
  }

  // Update a Faskes by UUID
  static async updateFaskes(uuid, data) {
    const validationResult = ZodValidator.validate(
      FaskesValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException({ error: validationResult.errors });
    }
    await FaskesRepository.updateFaskes(uuid, data);
    return successResponse("Data berhasil diedit");
  }

  // Get all Faskes
  static async getAllFaskes(page, pageSize) {
    const pages = Number(page) || 1;
    const limit = Number(pageSize) || 10;
    const result = await FaskesRepository.getAllFaskes(pages, limit);
    return successResponse("Data berhasil ditampilkan", result.faskesList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }
  // Get all Faskes
  static async getAllFaskesAktif() {
    const result = await FaskesRepository.getAllFaskesAktif();
    return successResponse("Data berhasil ditampilkan", result);
  }

  // Find a Faskes by UUID
  static async getFaskesById(uuid) {
    const faskes = await FaskesRepository.findFaskes(uuid);
    return successResponse("Data berhasil ditampilkan", faskes);
  }

  // Export all Faskes
  static async exportFaskes() {
    const result = await FaskesRepository.exportFaskes();
    return successResponse("Data berhasil di export", result);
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
          message: "Import data gagal",
          total_error: error.length,
          errors: error,
        };
      }
    } catch (error) {
      throw new Error(`Error: ${error.message}`);
    }

    let dataValidZod = [];

    for (let i = 0; i < dataValid.length; i++) {
      const validationResult = ZodValidator.validate(
        FaskesValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }
    // Proses data yang valid
    for (let i = 0; i < dataValidZod.length; i++) {
      await FaskesRepository.addFaskes(dataValidZod[i]);
    }

    // Mengembalikan respons dengan informasi sukses dan error
    return successResponse("Data berhasil di import");
  }

  // Search a Faskes by Name
  static async searchFaskes(query, page, pageSize) {
    const pages = Number(page) || 1;
    const limit = Number(pageSize) || 10;
    const result = await FaskesRepository.searchFaskes(query, pages, limit);

    return successResponse("Data berhasil ditampilkan", result.faskesList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  // Delete a Faskes by UUID
  static async deleteFaskes(uuid) {
    await FaskesRepository.deleteFaskes(uuid);
    return successResponse("Data berhasil dihapus");
  }

  static async restoreFaskes(uuid) {
    const result = await FaskesRepository.restoreFaskes(uuid);
    return result;
  }
}
