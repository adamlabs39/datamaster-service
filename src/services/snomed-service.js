import SNOMEDRepository from "../repositories/snomed-repository.js";
import SNOMEDValidation from "../validations/snomed-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";

export default class SNOMEDService {
  // Create a new SNOMED
  static async createSNOMED(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      SNOMEDValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new SNOMED
      await SNOMEDRepository.addSNOMED(data);
      return successResponse("SNOMED berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a SNOMED by UUID
  static async updateSNOMED(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      SNOMEDValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing SNOMED
      await SNOMEDRepository.updateSNOMED(uuid, data);
      return successResponse("SNOMED berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all SNOMED
  static async getAllSNOMED(page, pageSize) {
    try {
      const result = await SNOMEDRepository.getAllSNOMED(page, pageSize);
      return successResponse("Kategori Ruangan berhasil didapatkan!", {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
        snomedList: result.snomedList,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
  // Get all SNOMED
  static async getAllSNOMEDAktif() {
    try {
      const result = await SNOMEDRepository.getAllSNOMEDAktif();
      return successResponse("Kategori Ruangan berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
  // Export all SNOMED
  static async exportSNOMED() {
    try {
      const result = await SNOMEDRepository.exportSNOMED();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all SNOMED
  static async importSNOMED(filePath) {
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
        const kode = data[0].data[i][1];
        const name = data[0].data[i][2];
        const status = data[0].data[i][3];

        // validate data
        if (!kode || kode == undefined) {
          error.push("Kode SNOMED Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name SNOMED Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status SNOMED Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          code: kode,
          name: name,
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
        SNOMEDValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      let statusImport = [];

      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        const result = await SNOMEDRepository.addSNOMED(dataValidZod[i]);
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

  // Find a SNOMED by UUID
  static async getSNOMEDById(uuid) {
    try {
      const snomed = await SNOMEDRepository.findSNOMED(uuid);
      return successResponse("SNOMED berhasil didapatkan!", snomed);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a SNOMED by Name
  static async searchSNOMED(query) {
    try {
      const snomed = await SNOMEDRepository.searchSNOMED(query);
      return successResponse("SNOMED berhasil didapatkan!", snomed);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a SNOMED by UUID
  static async deleteSNOMED(uuid) {
    try {
      await SNOMEDRepository.deleteSNOMED(uuid);
      return successResponse("SNOMED berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
