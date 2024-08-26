import SNOMEDRepository from "../repositories/snomed-repository.js";
import SNOMEDValidation from "../validations/snomed-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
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
      throw new ValidationException({ errors: validationResult.errors });
    }
    await SNOMEDRepository.addSNOMED(data);
    return successResponse("Data berhasil disimpan");
  }

  // Update a SNOMED by UUID
  static async updateSNOMED(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      SNOMEDValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }
    await SNOMEDRepository.updateSNOMED(uuid, data);
    return successResponse("Data berhasil diedit");
  }

  // Get all SNOMED
  static async getAllSNOMED(page, pageSize) {
    const result = await SNOMEDRepository.getAllSNOMED(page, pageSize);
    return successResponse("Data berhasil ditampilkan", result.snomedList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }
  // Get all SNOMED
  static async getAllSNOMEDAktif() {
    const result = await SNOMEDRepository.getAllSNOMEDAktif();
    return successResponse("Data berhasil ditampilkan", result);
  }
  // Export all SNOMED
  static async exportSNOMED() {
    const result = await SNOMEDRepository.exportSNOMED();
    return successResponse("Data berhasil di export", result);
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
    const snomed = await SNOMEDRepository.findSNOMED(uuid);
    return successResponse("Data berhasil ditampilkan", snomed);
  }

  // Search a SNOMED by Name
  static async searchSNOMED(query, page, pageSize) {
    const pages = Number(page) || 1;
    const limit = Number(pageSize) || 10;
    const result = await SNOMEDRepository.searchSNOMED(query, pages, limit);
    return successResponse("Data berhasil ditampilkan", result.snomedList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  // Delete a SNOMED by UUID
  static async deleteSNOMED(uuid) {
    await SNOMEDRepository.deleteSNOMED(uuid);
    return successResponse("Data berhasil dihapus!");
  }
}
