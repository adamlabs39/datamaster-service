import ValidationException from "../errors/validation-exception.js";
import DiagnosisRepository from "../repositories/diagnosis-repository.js";
import DiagnosisValidation from "../validations/diagnosis-validation.js";
import ZodValidator from "../validations/validator.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";

export default class DiagnosisService {
  // Create a new Diagnosis
  static async createDiagnosis(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      DiagnosisValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Diagnosis
      await DiagnosisRepository.addDiagnosis(data);
      return successResponse("Diagnosis berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Diagnosis by UUID
  static async updateDiagnosis(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      DiagnosisValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Diagnosis
      await DiagnosisRepository.updateDiagnosis(uuid, data);
      return successResponse("Diagnosis berhasil diupdate!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Diagnosis
  static async getAllDiagnosis(page, pageSize) {
    try {
      const result = await DiagnosisRepository.getAllDiagnosis(page, pageSize);
      return successResponse(
        "Diagnosis berhasil didapatkan!",
        result.diagnosisList,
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
  // Get all Diagnosis
  static async getAllDiagnosisAktif() {
    try {
      const result = await DiagnosisRepository.getAllDiagnosisAktif();
      return successResponse("Diagnosis berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Diagnosis
  static async exportDiagnosis() {
    try {
      const result = await DiagnosisRepository.exportDiagnosis();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Diagnosis
  static async importDiagnosis(filePath) {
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
          error.push("Kode Diagnosis Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Diagnosis UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Diagnosis Pada Baris " + (no + 1) + " Kosong ");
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
        DiagnosisValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      let statusImport = [];

      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await DiagnosisRepository.addDiagnosis(dataValidZod[i]);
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

  // Find a Diagnosis by UUID
  static async getDiagnosisById(uuid) {
    try {
      const diagnosis = await DiagnosisRepository.findDiagnosis(uuid);
      return successResponse("Diagnosis berhasil didapatkan!", diagnosis);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Diagnosis by UUID
  static async searchDiagnosis(query, page, pageSize) {
    try {
      const result = await DiagnosisRepository.searchDiagnosis(
        query,
        page,
        pageSize
      );
      return successResponse(
        "Diagnosis berhasil didapatkan!",
        result.diagnosisList,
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

  // Delete a Diagnosis by UUID
  static async deleteDiagnosis(uuid) {
    try {
      await DiagnosisRepository.deleteDiagnosis(uuid);
      return successResponse("Diagnosis berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
