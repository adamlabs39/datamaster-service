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
      throw new ValidationException({ errors: validationResult.errors });
    }
    await KategoriRuanganRepository.addKategoriRuangan(data);
    return successResponse("Data berhasil disimpan");
  }

  // Update a KategoriRuangan by UUID
  static async updateKategoriRuangan(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      KategoriRuanganValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    await KategoriRuanganRepository.updateKategoriRuangan(uuid, data);
    return successResponse("Data berhasil diedit");
  }

  // Get all KategoriRuangan
  static async getAllKategoriRuangan(page, pageSize) {
    const result = await KategoriRuanganRepository.getAllKategoriRuangan(
      page,
      pageSize
    );
    return successResponse(
      "Data berhasil ditampilkan",
      result.kategoriRuanganList,
      {
        page: result.paginationInfo.currentPage,
        page_size: result.paginationInfo.limit,
        total: result.totalItems,
      }
    );
  }

  // Get all KategoriRuangan
  static async getAllKategoriRuanganAktif() {
    const result = await KategoriRuanganRepository.getAllKategoriRuanganAktif();
    return successResponse("Data berhasil ditampilkan", result);
  }

  // Export all KategoriRuangan
  static async exportKategoriRuangan() {
    const result = await KategoriRuanganRepository.exportKategoriRuangan();
    return successResponse("Data berhasil di export", result);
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
    const kategoriRuangan = await KategoriRuanganRepository.findKategoriRuangan(
      uuid
    );
    return successResponse("Data berhasil ditampilkan!", kategoriRuangan);
  }

  // Search a Faskes by Name
  static async searchKategoriRuangan(query, page, pageSize) {
    const result = await KategoriRuanganRepository.searchKategoriRuangan(
      query,
      page,
      pageSize
    );
    return successResponse(
      "Data berhasil ditampilkan",
      result.kategoriRuanganList,
      {
        page: result.paginationInfo.currentPage,
        page_size: result.paginationInfo.limit,
        total: result.totalItems,
      }
    );
  }

  // Delete a KategoriRuangan by UUID
  static async deleteKategoriRuangan(uuid) {
    await KategoriRuanganRepository.deleteKategoriRuangan(uuid);
    return successResponse("Data berhasil dihapus!");
  }
}
