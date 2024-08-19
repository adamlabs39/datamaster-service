import KategoriRuanganRepository from "../repositories/kategori_ruangan-repository.js";
import KategoriRuanganValidation from "../validations/kategori_ruangan-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";

export default class KategoriRuanganService {
  // Create a new KategoriRuangan
  static async createKategoriRuangan(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      KategoriRuanganValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new KategoriRuangan
      await KategoriRuanganRepository.addKategoriRuangan(data);
      return successResponse("Kategori Ruangan berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a KategoriRuangan by UUID
  static async updateKategoriRuangan(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      KategoriRuanganValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing KategoriRuangan
      await KategoriRuanganRepository.updateKategoriRuangan(uuid, data);

      return successResponse("Kategori Ruangan berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all KategoriRuangan
  static async getAllKategoriRuangan(page, pageSize) {
    try {
      const result = await KategoriRuanganRepository.getAllKategoriRuangan(
        page,
        pageSize
      );
      return successResponse(
        "Kategori Ruangan berhasil didapatkan!",
        result.kategoriRuanganList,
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

  // Get all KategoriRuangan
  static async getAllKategoriRuanganAktif() {
    try {
      const result =
        await KategoriRuanganRepository.getAllKategoriRuanganAktif();
      return successResponse("Kategori Ruangan berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all KategoriRuangan
  static async exportKategoriRuangan() {
    try {
      const result = await KategoriRuanganRepository.exportKategoriRuangan();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all KategoriRuangan
  static async importKategoriRuangan(filePath) {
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
        const status = data[0].data[i][4];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kode || kode == undefined) {
          error.push(
            "Kode Kategori Ruangan Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (!name || name == undefined) {
          error.push(
            "Name Kategori Ruangan UUID Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (status == undefined) {
          error.push(
            "Status Kategori Ruangan Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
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
        KategoriRuanganValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      let statusImport = [];

      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await KategoriRuanganRepository.addKategoriRuangan(dataValidZod[i]);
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

  // Find a KategoriRuangan by UUID
  static async getKategoriRuanganById(uuid) {
    try {
      const kategoriRuangan =
        await KategoriRuanganRepository.findKategoriRuangan(uuid);
      return successResponse(
        "Kategori Ruangan berhasil didapatkan!",
        kategoriRuangan
      );
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a Faskes by Name
  static async searchKategoriRuangan(query, page, pageSize) {
    try {
      const result = await KategoriRuanganRepository.searchKategoriRuangan(
        query,
        page,
        pageSize
      );
      return successResponse(
        "Kategori Ruangan berhasil didapatkan!",
        result.kategoriRuanganList,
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

  // Delete a KategoriRuangan by UUID
  static async deleteKategoriRuangan(uuid) {
    try {
      await KategoriRuanganRepository.deleteKategoriRuangan(uuid);
      return successResponse("Kategori Ruangan berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
