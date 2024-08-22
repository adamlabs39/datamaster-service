import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import NakesRepository from "../repositories/nakes-repository.js";
import NakesValidation from "../validations/nakes-validation.js";
import { parseData } from "../helpers/date-parsing.js";
import SatuSehatId from "../helpers/axios-instance.js";

export default class NakesService {
  // Create a new Nakes
  static async createNakes(data) {
    const resultParsing = parseData(data);

    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      NakesValidation.CREATE,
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

      await NakesRepository.addNakes({ ...data, satu_sehat_id });
      return successResponse("Nakes berhasil dibuat!");
    } catch (error) {
      // console.log(error);
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Nakes by UUID
  static async updateNakes(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      NakesValidation.UPDATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Nakes
      await NakesRepository.updateNakes(uuid, data);
      return successResponse("Nakes berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Nakes
  static async getAllNakes(page, pageSize) {
    try {
      const result = await NakesRepository.getAllNakes(page, pageSize);
      return successResponse(
        "Kategori Ruangan berhasil didapatkan!",
        result.nakesList,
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
  // Get all Nakes
  static async getAllNakesAktif() {
    try {
      const result = await NakesRepository.getAllNakesAktif();
      return successResponse("Kategori Ruangan berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Nakes by UUID
  static async getNakesById(uuid) {
    try {
      const nakes = await NakesRepository.findNakes(uuid);
      return successResponse("Nakes berhasil didapatkan!", nakes);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async getAllNakesAktif() {
    try {
      const nakesList = await NakesRepository.getAllNakesAktif();
      return successResponse("Nakes berhasil didapatkan!", nakesList);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a Nakes by Name
  static async searchNakes(query, page, pageSize) {
    try {
      const result = await NakesRepository.searchNakes(query, page, pageSize);
      return successResponse("Nakes berhasil didapatkan!", result.NakesList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Nakes
  static async exportNakes() {
    try {
      const result = await NakesRepository.exportNakes();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Nakes
  static async importNakes(filePath) {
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
        const name = data[0].data[i][2];
        const satu_sehat_id = data[0].data[i][3];
        const nik = data[0].data[i][4];
        const str = data[0].data[i][5];
        const tanggal_lahir = data[0].data[i][6];
        const gender = data[0].data[i][7];
        const status = data[0].data[i][8];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Nakes Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!satu_sehat_id || satu_sehat_id == undefined) {
          error.push("Satu Sehat ID Nakes Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!nik || nik == undefined) {
          error.push("NIK Nakes Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!str || str == undefined) {
          error.push("NIK Nakes Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!tanggal_lahir || tanggal_lahir == undefined) {
          error.push(
            "Tanggal Lahir Nakes  Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (!gender || gender == undefined) {
          error.push("Gender Nakes  Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Lokasi Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          name: name,
          tanggal_lahir: tanggal_lahir,
          satu_sehat_id: satu_sehat_id,
          nik: String(nik),
          str: str,
          gender: gender,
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
      const resultParsing = parseData(dataValid[i]);

      const validationResult = ZodValidator.validate(
        NakesValidation.CREATE,
        resultParsing
      );

      dataValidZod.push(validationResult);
    }

    try {
      let statusImport = [];
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await NakesRepository.addNakes(dataValidZod[i]);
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

  // Delete a Nakes by UUID
  static async deleteNakes(uuid) {
    try {
      await NakesRepository.deleteNakes(uuid);
      return successResponse("Nakes berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
