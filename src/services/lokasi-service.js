import LokasiRepository from "../repositories/lokasi-repository.js";
import LokasiValidation from "../validations/lokasi-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";

export default class LokasiService {
  // Create a new Lokasi
  static async createLokasi(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      LokasiValidation.CREATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // const satu_sehat_id = await SatuSehatId.getSatuSehatIdByNik(data.nik);
      await LokasiRepository.addNakes({ ...data, satu_sehat_id: null });
      // Create a new Lokasi
      await LokasiRepository.addLokasi(data);
      return successResponse("Data berhasil disimpan!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Lokasi by UUID
  static async updateLokasi(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      LokasiValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Lokasi
      await LokasiRepository.updateLokasi(uuid, data);
      return successResponse("Data berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Lokasi
  static async getAllLokasi(page, pageSize) {
    try {
      const result = await LokasiRepository.getAllLokasi(page, pageSize);
      return successResponse("Data berhasil ditampilkan", result.lokasiList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
  // Get all Lokasi
  static async getAllLokasiAktif() {
    try {
      const result = await LokasiRepository.getAllLokasiAktif();
      return successResponse("Data berhasil ditampilkan", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Lokasi by UUID
  static async getLokasiById(uuid) {
    try {
      const lokasi = await LokasiRepository.findLokasi(uuid);
      return successResponse("Data berhasil ditampilkan", lokasi);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Lokasi
  static async exportLokasi() {
    try {
      const result = await LokasiRepository.exportLokasi();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Lokasi
  static async importLokasi(filePath) {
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
        const description = String(data[0].data[i][4]);
        const phone = data[0].data[i][5];
        const email = data[0].data[i][6];
        const url = data[0].data[i][7];
        const status_operasional = data[0].data[i][8];
        const satu_sehat_id = data[0].data[i][9];
        const organization_uuid = data[0].data[i][10];
        const location_type = data[0].data[i][11];
        const class_code = data[0].data[i][12];
        const class_name = data[0].data[i][13];
        const part_of_name = data[0].data[i][14];
        const part_of = data[0].data[i][15];
        const status = data[0].data[i][16];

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
        if (!description || description == undefined) {
          error.push(
            "Description Lokasi UUID Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (!phone || phone == undefined) {
          error.push("Phone Lokasi Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        if (!organization_uuid || organization_uuid == undefined) {
          error.push("Organization Uuid Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!satu_sehat_id || satu_sehat_id == undefined) {
          error.push("Satu Sehat ID Pada Baris " + (no + 1) + " Kosong ");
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
          description: description,
          phone: String(phone),
          satu_sehat_id: satu_sehat_id,
          organization_uuid: organization_uuid,
          status: status,
          email: email,
          url: url,
          status_operasioal: status_operasional,
          location_type: location_type,
          class_code: class_code,
          class_name: class_name,
          part_of_name: part_of_name,
          part_of: part_of,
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
        LokasiValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    // console.log(dataValidZod);
    try {
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await LokasiRepository.addLokasi(dataValidZod[i]);
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse("Data berhasil diimport!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // search a Lokasi by name
  static async searchLokasi(query, page, pageSize) {
    try {
      const result = await LokasiRepository.searchLokasi(query, page, pageSize);
      return successResponse("Data berhasil ditampilkan", result.lokasiList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Lokasi by UUID
  static async deleteLokasi(uuid) {
    try {
      await LokasiRepository.deleteLokasi(uuid);
      return successResponse("Data berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
