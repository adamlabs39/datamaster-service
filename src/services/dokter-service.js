import DokterRepository from "../repositories/dokter-repository.js";
import { parseData } from "../helpers/date-parsing.js";
import DokterValidation from "../validations/dokter-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import SatuSehatId from "../helpers/axios-instance.js";

export default class DokterService {
  // Create a new Dokter
  static async createDokter(data) {
    // // Fungsi untuk mengonversi data sesuai schema
    const resultParsing = parseData(data);

    // // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      DokterValidation.CREATE,
      resultParsing
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      const satu_sehat_id = await SatuSehatId.getSatuSehatIdByNik(data.nik);
      console.log(satu_sehat_id);
      await NakesRepository.addNakes({ ...data, satu_sehat_id });
      // Create a new Dokter
      await DokterRepository.addDokter(data);
      return successResponse("Dokter berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Dokter by UUID
  static async updateDokter(uuid, data) {
    // const resultParsing = parseData(data);

    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      DokterValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      await DokterRepository.updateDokter(uuid, data);
      return successResponse("Dokter berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Dokter
  static async getAllDokter(page, pageSize) {
    try {
      const result = await DokterRepository.getAllDokter(page, pageSize);
      return successResponse("Dokter berhasil didapatkan!", result.dokterList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Dokter
  static async exportDokter() {
    try {
      const result = await DokterRepository.exportDokter();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Dokter
  static async importDokter(filePath) {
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
        const no = data[0].data[i][0];
        const faskes_uuid = data[0].data[i][1];
        const code_bpjs = data[0].data[i][2];
        const code_antrian = data[0].data[i][3];
        const name = data[0].data[i][4];
        const title = data[0].data[i][5];
        const sip = data[0].data[i][6];
        const str = data[0].data[i][7];
        const lokasi_uuid = data[0].data[i][8];
        const satu_sehat_id = data[0].data[i][9];
        const NIK = data[0].data[i][10];
        const tanggal_lahir = data[0].data[i][11];
        const gender = data[0].data[i][12];
        const status = data[0].data[i][13];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!code_bpjs || code_bpjs == undefined) {
          error.push("Kode BPJS Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!code_antrian || code_antrian == undefined) {
          error.push("Kode Antrian Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Dokter Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!sip || sip == undefined) {
          error.push("SIP Dokter Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!str || str == undefined) {
          error.push("SIP Dokter Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!lokasi_uuid || lokasi_uuid == undefined) {
          error.push("Lokasi UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!satu_sehat_id || satu_sehat_id == undefined) {
          error.push("Satu Sehat Id Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!NIK || NIK == undefined) {
          error.push("NIK Dokter Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!tanggal_lahir || tanggal_lahir == undefined) {
          error.push(
            "Tanggal Lahir Dokter Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (!gender || gender == undefined) {
          error.push("Gender Dokter Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Dokter Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          code_bpjs: code_bpjs,
          code_antrian: code_antrian,
          name: name,
          sip: String(sip),
          str: str,
          lokasi_uuid: lokasi_uuid,
          tanggal_lahir: tanggal_lahir,
          satu_sehat_id: satu_sehat_id,
          nik: String(NIK),
          gender: gender,
          status: status,
          title: title,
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
      const resultParsing = parseData(dataValid[i]);

      const validationResult = ZodValidator.validate(
        DokterValidation.CREATE,
        resultParsing
      );

      dataValidZod.push(validationResult);
    }

    try {
      let messageInsert = [];
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await DokterRepository.addDokter(dataValidZod[i]);
        messageInsert.push("Dokter Baris " + (i + 1) + " Berhasil Diimport");
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse(messageInsert);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Dokter aktif
  static async getAllDokterAktif() {
    try {
      const result = await DokterRepository.getAllDokterAktif();
      return successResponse("Dokter berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Dokter by UUID
  static async getDokterById(uuid) {
    try {
      const dokter = await DokterRepository.findDokter(uuid);
      return successResponse("Dokter berhasil didapatkan!", dokter);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Dokter by UUID
  static async searchDokter(query, page, pageSize) {
    try {
      const result = await DokterRepository.searchDokter(query, page, pageSize);

      return successResponse("Dokter berhasil didapatkan!", result.dokterList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Dokter by UUID
  static async deleteDokter(uuid) {
    try {
      await DokterRepository.deleteDokter(uuid);
      return successResponse("Dokter berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
