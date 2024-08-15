import TindakanRepository from "../repositories/tindakan-repository.js";
import TindakanValidation from "../validations/tindakan-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";

export default class TindakanService {
  // Create a new Tindakan
  static async createTindakan(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      TindakanValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Tindakan
      await TindakanRepository.addTindakan(data);
      return successResponse("Tindakan berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Tindakan by UUID
  static async updateTindakan(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      TindakanValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Tindakan
      await TindakanRepository.updateTindakan(uuid, data);
      return successResponse("Tindakan berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Tindakan
  static async exportTindakan() {
    try {
      const result = await TindakanRepository.exportTindakan();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Tindakan
  static async importTindakan(filePath) {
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
        const faskes_uuid = data[0].data[i][1];
        const kode = data[0].data[i][2];
        const name = data[0].data[i][3];
        const SNOMED_uuid = data[0].data[i][4];
        const ICD9_uuid = data[0].data[i][5];
        const status = data[0].data[i][6];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kode || kode == undefined) {
          error.push("Kode Tindakan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Tindakan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Tindakan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          code: kode,
          name: name,
          SNOMED_uuid: SNOMED_uuid,
          ICD9_uuid: ICD9_uuid,
          status: status,
        });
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
        TindakanValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      let statusImport = [];

      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        const result = await TindakanRepository.addTindakan(dataValidZod[i]);
        if (!result) {
          continue;
        }
        statusImport.push(
          "Data baris ke-" + (i + 1) + " berhasil ditambahkan."
        );
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse(statusImport);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Tindakan
  static async getAllTindakan(page, pageSize) {
    try {
      const result = await TindakanRepository.getAllTindakan(page, pageSize);
      return successResponse(
        "Tindakan berhasil didapatkan!",
        result.tindakanList,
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

  // Get all Tindakan
  static async getAllTindakanAktif() {
    try {
      const result = await TindakanRepository.getAllTindakanAktif();
      return successResponse("Tindakan berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Tindakan by UUID
  static async getTindakanById(uuid) {
    try {
      const tindakan = await TindakanRepository.findTindakan(uuid);
      return successResponse("Tindakan berhasil didapatkan!", tindakan);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async searchTindakan(query, page, pageSize) {
    try {
      const result = await TindakanRepository.searchTindakan(
        query,
        page,
        pageSize
      );
      return successResponse(
        "Tindakan berhasil didapatkan!",
        result.tindakanList,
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

  // Delete a Tindakan by UUID
  static async deleteTindakan(uuid) {
    try {
      await TindakanRepository.deleteTindakan(uuid);
      return successResponse("Tindakan berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
