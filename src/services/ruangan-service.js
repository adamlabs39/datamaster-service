import RuanganRepository from "../repositories/ruangan-repository.js";
import RuanganValidation from "../validations/ruangan-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/success-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";

export default class RuanganService {
  // Create a new Ruangan
  static async createRuangan(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      RuanganValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Ruangan
      await RuanganRepository.addRuangan(data);
      return successResponse("Ruangan berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Ruangan by UUID
  static async updateRuangan(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      RuanganValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Ruangan
      await RuanganRepository.updateRuangan(uuid, data);

      return successResponse("Ruangan berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Ruangan
  static async getAllRuangan(page, pageSize) {
    try {
      const result = await RuanganRepository.getAllRuangan(page, pageSize);
      return successResponse(
        "Ruangan berhasil didapatkan!",
        result.ruanganList,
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

  // Get all Ruangan
  static async getAllRuanganAktif() {
    try {
      const result = await RuanganRepository.getAllRuanganAktif();
      return successResponse("Ruangan berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Ruangan
  static async exportRuangan() {
    try {
      const result = await RuanganRepository.exportRuangan();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Ruangan
  static async importRuangan(filePath) {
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
        const qty_bed = data[0].data[i][4];
        const no_room = data[0].data[i][5];
        const kategoriRuangan_uuid = data[0].data[i][6];
        const kelasRuangan = data[0].data[i][7];
        const status = data[0].data[i][8];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kode || kode == undefined) {
          error.push("Kode Ruangan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Ruangan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!no_room || no_room == undefined) {
          error.push("No Room Ruangan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kategoriRuangan_uuid || kategoriRuangan_uuid == undefined) {
          error.push(
            "Kategori Ruangan UUID Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (!kelasRuangan || kelasRuangan == undefined) {
          error.push("Kelas Ruangan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Ruangan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          code: kode,
          name: name,
          qty_bed: qty_bed,
          no_room: no_room,
          kategoriRuangan_uuid: kategoriRuangan_uuid,
          kelasRuangan: kelasRuangan, // kelas 1, kelas 2, kelas 3, VIP, VVIP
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
        RuanganValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await RuanganRepository.addRuangan(dataValidZod[i]);
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse("Data berhasil diimport!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Ruangan by UUID
  static async getRuanganById(uuid) {
    try {
      const ruangan = await RuanganRepository.findRuangan(uuid);
      return successResponse("Ruangan berhasil didapatkan!", ruangan);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a Ruangan by Name
  static async searchRuangan(query, page, pageSize) {
    try {
      const result = await RuanganRepository.searchRuangan(
        query,
        page,
        pageSize
      );
      return successResponse(
        "Ruangan berhasil didapatkan!",
        result.ruanganList,
        {
          currentPage: result.paginationInfo.currentPage,
          totalPages: result.paginationInfo.totalPages,
          limit: result.paginationInfo.limit,
          totalItems: result.totalItems,
        }
      );
    } catch (error) {
      console.log(error);
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Ruangan by UUID
  static async deleteRuangan(uuid) {
    try {
      await RuanganRepository.deleteRuangan(uuid);
      return successResponse("Ruangan berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
