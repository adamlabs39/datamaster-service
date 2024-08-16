import SuratRepository from "../repositories/surat-repository.js";
import SuratValidation from "../validations/surat-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";

export default class SuratService {
  // Create a new Surat
  static async createSurat(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      SuratValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Surat
      await SuratRepository.addSurat(data);
      return successResponse("General Consent berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Surat by UUID
  static async updateSurat(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      SuratValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Surat
      await SuratRepository.updateSurat(uuid, data);

      return successResponse("General Consent berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Surat
  static async getAllSurat(page, pageSize) {
    try {
      const result = await SuratRepository.getAllSurat(page, pageSize);
      return successResponse(
        "General Consent berhasil didapatkan!",
        result.suratList,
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
  // Get all Surat
  static async getAllSuratAktif() {
    try {
      const result = await SuratRepository.getAllSuratAktif();
      return successResponse("General Consent berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Surat
  static async exportSurat() {
    try {
      const result = await SuratRepository.exportSurat();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Surat
  static async importSurat(filePath) {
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
        const kode = data[0].data[i][2];
        const name = data[0].data[i][3];
        const kategori_surat = data[0].data[i][4];
        const isi_surat = data[0].data[i][5];
        const organization_uuid = data[0].data[i][6];
        const status = data[0].data[i][7];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kode || kode == undefined) {
          error.push("Kode Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kategori_surat || kategori_surat == undefined) {
          error.push("Kategori Surat Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!isi_surat || isi_surat == undefined) {
          error.push("Isi Surat Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!organization_uuid || organization_uuid == undefined) {
          error.push("Organization UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Lokasi Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          code: kode,
          name: name,
          kategori_surat: kategori_surat,
          isi_surat: isi_surat,
          organization_uuid: organization_uuid,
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
        SuratValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await SuratRepository.addSurat(dataValidZod[i]);
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse("Data berhasil diimport!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Surat by UUID
  static async getSuratById(uuid) {
    try {
      const surat = await SuratRepository.findSurat(uuid);
      return successResponse("Surat berhasil didapatkan!", surat);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async searchSurat(query, page, pageSize) {
    try {
      const result = await SuratRepository.searchSurat(query, page, pageSize);
      return successResponse("Surat berhasil didapatkan!", result.suratList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Surat by UUID
  static async deleteSurat(uuid) {
    try {
      await SuratRepository.deleteSurat(uuid);
      return successResponse("Surat berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
