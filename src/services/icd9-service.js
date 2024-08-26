import ICD9Repository from "../repositories/icd9-repository.js";
import ICD9Validation from "../validations/icd9-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";

export default class ICD9Service {
  // Create a new ICD9
  static async createICD9(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(ICD9Validation.CREATE, data);

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    await ICD9Repository.addICD9(data);
    return successResponse("Data berhasil disimpan!");
  }

  // Update a ICD9 by UUID
  static async updateICD9(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(ICD9Validation.UPDATE, data);

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }
    await ICD9Repository.updateICD9(uuid, data);
    return successResponse("Data berhasil diedit");
  }

  // Get all ICD9
  static async getAllICD9(page, pageSize) {
    const result = await ICD9Repository.getAllICD9(page, pageSize);
    return successResponse("Data berhasil ditampilkan", result.icd9List, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  // Export all ICD9
  static async exportICD9() {
    const result = await ICD9Repository.exportICD9();
    return successResponse("Data berhasil di export", result);
  }

  // Import all ICD9
  static async importICD9(filePath) {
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
          error.push("Kode ICD9 Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name ICD9 Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status ICD9 Pada Baris " + (no + 1) + " Kosong ");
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
        ICD9Validation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      let statusImport = [];

      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        const result = await ICD9Repository.addICD9(dataValidZod[i]);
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

  // Get all ICD9
  static async getAllICD9Aktif() {
    const result = await ICD9Repository.getAllICD9Aktif();
    return successResponse("Data berhasil ditampilkan", result);
  }

  // Find a ICD9 by UUID
  static async getICD9ById(uuid) {
    const icd9 = await ICD9Repository.findICD9(uuid);
    return successResponse("Data berhasil ditampilkan", icd9);
  }

  // Search a ICD9 by Name
  static async searchICD9(query, page, pageSize) {
    const result = await ICD9Repository.searchICD9(query, page, pageSize);

    return successResponse("Data berhasil ditampilkan!", result.icd9List, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  // Delete a ICD9 by UUID
  static async deleteICD9(uuid) {
    await ICD9Repository.deleteICD9(uuid);
    return successResponse("Data berhasil dihapus!");
  }
}
