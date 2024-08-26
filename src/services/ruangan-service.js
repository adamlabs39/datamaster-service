import RuanganRepository from "../repositories/ruangan-repository.js";
import RuanganValidation from "../validations/ruangan-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";

export default class RuanganService {
  static async createRuangan(data) {
    const validationResult = ZodValidator.validate(
      RuanganValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }
    await RuanganRepository.addRuangan(data);
    return successResponse("Data berhasil disimpan");
  }

  // Update a Ruangan by UUID
  static async updateRuangan(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      RuanganValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    await RuanganRepository.updateRuangan(uuid, data);
    return successResponse("Data berhasil diubah");
  }

  // Get all Ruangan
  static async getAllRuangan(page, pageSize) {
    const result = await RuanganRepository.getAllRuangan(page, pageSize);
    return successResponse("Data berhasil ditampilkan", result.ruanganList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  // Get all Ruangan
  static async getAllRuanganAktif() {
    const result = await RuanganRepository.getAllRuanganAktif();
    return successResponse("Data berhasil ditampilkan", result);
  }

  // Export all Ruangan
  static async exportRuangan() {
    const result = await RuanganRepository.exportRuangan();
    return successResponse("Data berhasil di export", result);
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
        const no_room = data[0].data[i][4];
        const kategoriRuangan_uuid = data[0].data[i][5];
        const kelasRuangan = data[0].data[i][6];
        const status = data[0].data[i][7];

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
      return successResponse("Data berhasil di import");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Ruangan by UUID
  static async getRuanganById(uuid) {
    const ruangan = await RuanganRepository.findRuangan(uuid);
    return successResponse("Data berhasil ditampilkan", ruangan);
  }

  // Search a Ruangan by Name
  static async searchRuangan(
    name,
    page,
    pageSize,
    kategori_ruangan_uuid,
    kelas_ruangan
  ) {
    const result = await RuanganRepository.searchRuangan(
      name,
      page,
      pageSize,
      kategori_ruangan_uuid,
      kelas_ruangan
    );
    return successResponse("Data berhasil ditampilkan", result.ruanganList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  // Delete a Ruangan by UUID
  static async deleteRuangan(uuid) {
    await RuanganRepository.deleteRuangan(uuid);
    return successResponse("Data berhasil dihapus");
  }
}
