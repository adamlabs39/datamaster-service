import PenjaminRepository from "../repositories/penjamin-repository.js";
import PenjaminValidation from "../validations/penjamin-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";

export default class PenjaminService {
  // Create a new Penjamin
  static async createPenjamin(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      PenjaminValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Penjamin
      await PenjaminRepository.addPenjamin(data);
      return successResponse("Penjamin berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Penjamin by UUID
  static async updatePenjamin(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      PenjaminValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Penjamin
      await PenjaminRepository.updatePenjamin(uuid, data);
      return successResponse("Penjamin berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Penjamin
  static async getAllPenjamin(page, pageSize) {
    try {
      const result = await PenjaminRepository.getAllPenjamin(page, pageSize);
      return successResponse(
        "Kategori Ruangan berhasil didapatkan!",
        result.penjaminList,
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
  // Get all Penjamin
  static async getAllPenjaminAktif() {
    try {
      const result = await PenjaminRepository.getAllPenjaminAktif();
      return successResponse("Kategori Ruangan berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Penjamin by UUID
  static async getPenjaminById(uuid) {
    try {
      const penjamin = await PenjaminRepository.findPenjamin(uuid);
      return successResponse("Penjamin berhasil didapatkan!", penjamin);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async getAllPenjaminAktif() {
    try {
      const penjaminList = await PenjaminRepository.getAllPenjaminAktif();
      return successResponse("Penjamin berhasil didapatkan!", penjaminList);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a Penjamin by Name
  static async searchPenjamin(query, page, pageSize) {
    try {
      const result = await PenjaminRepository.searchPenjamin(
        query,
        page,
        pageSize
      );
      return successResponse(
        "Penjamin berhasil didapatkan!",
        result.penjaminList,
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

  // Export all Penjamin
  static async exportPenjamin() {
    try {
      const result = await PenjaminRepository.exportPenjamin();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Penjamin
  static async importPenjamin(filePath) {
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
        let phone = data[0].data[i][4];
        const address = data[0].data[i][5];
        const status = data[0].data[i][6];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kode || kode == undefined) {
          error.push("Kode Lokasi Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Lokasi UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Lokasi Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        // convert number to string
        if (phone) {
          phone = String(phone);
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          code: kode,
          name: name,
          phone: phone,
          address: address,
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
        PenjaminValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    console.log(dataValidZod);
    try {
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await PenjaminRepository.addPenjamin(dataValidZod[i]);
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse("Data berhasil diimport!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Penjamin by UUID
  static async deletePenjamin(uuid) {
    try {
      await PenjaminRepository.deletePenjamin(uuid);
      return successResponse("Penjamin berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
