import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import BedValidation from "../validations/bed-validation.js";
import BedRepository from "../repositories/bed-repository.js";

export default class BedService {
  // Create a new Bed
  static async createBed(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(BedValidation.CREATE, data);

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Bed
      await BedRepository.addBed(data);
      return successResponse("Bed berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Bed by UUID
  static async updateBed(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(BedValidation.UPDATE, data);
    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Bed
      await BedRepository.updateBed(uuid, data);
      return successResponse("Bed berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Bed
  static async getAllBed(page, pageSize, faskes_uuid) {
    try {
      const result = await BedRepository.getAllBed(page, pageSize, faskes_uuid);
      return successResponse("Bed berhasil didapatkan!", result.bedList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
  // Get all Bed
  static async getAllBedAktif(faskes_uuid) {
    try {
      const result = await BedRepository.getAllBedAktif(faskes_uuid);
      return successResponse("Kategori Ruangan berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Bed by UUID
  static async getBedById(uuid) {
    try {
      const bed = await BedRepository.findBed(uuid);
      return successResponse("Bed berhasil didapatkan!", bed);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async getAllBedAktif() {
    try {
      const bedList = await BedRepository.getAllBedAktif();
      return successResponse("Bed berhasil didapatkan!", bedList);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a Bed by Name
  static async searchBed(query, page, pageSize, faskes_uuid) {
    try {
      const result = await BedRepository.searchBed(query, page, pageSize, faskes_uuid);
      return successResponse("Bed berhasil didapatkan!", result.bedList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Bed
  static async exportBed() {
    try {
      const result = await BedRepository.exportBed();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Bed
  static async importBed(filePath) {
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
        // no	faskes_uuid	code	name	description	phone	email	url	status_operasional	satu_sehat_id	organization_uuid	location_type	class_code	class_name	part_of_name	part_of	status

        const no = data[0].data[i][0];
        const faskes_uuid = data[0].data[i][1];
        const ruangan_uuid = data[0].data[i][2];
        const status = data[0].data[i][3];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Lokasi Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          ruangan_uuid: ruangan_uuid,
          status: status,
        });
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
        BedValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    // console.log(dataValidZod);

    try {
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await BedRepository.addBed(dataValidZod[i]);
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse("Data berhasil diimport!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Bed by UUID
  static async deleteBed(uuid) {
    try {
      await BedRepository.deleteBed(uuid);
      return successResponse("Bed berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
