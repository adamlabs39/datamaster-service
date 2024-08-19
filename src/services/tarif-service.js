import TarifRepository from "../repositories/tarif-repository.js";
import TarifValidation from "../validations/tarif-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";

export default class TarifService {
  // Create a new Tarif
  static async createTarif(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      TarifValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Create a new Tarif
      await TarifRepository.addTarif(data);
      return successResponse("Tarif berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  // Update a Tarif by UUID
  static async updateTarif(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      TarifValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }

    try {
      // Update the existing Tarif
      await TarifRepository.updateTarif(uuid, data);

      return successResponse("Tarif berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  // Get all Tarif
  static async getAllTarif(page, pageSize) {
    try {
      const result = await TarifRepository.getAllTarif(page, pageSize);
      return successResponse("Tarif berhasil didapatkan!", result.tarifList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
  // Get all Tarif
  static async getAllTarifAktif() {
    try {
      const result = await TarifRepository.getAllTarifAktif();
      return successResponse("Tarif berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Tarif
  static async exportTarif() {
    try {
      const result = await TarifRepository.exportTarif();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Tarif
  static async importTarif(filePath) {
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
        const tindakan_uuid = data[0].data[i][2];
        const jenis_tarif = data[0].data[i][3];
        const name = data[0].data[i][4];
        const organization_uuid = data[0].data[i][5];
        const penjamin_uuid = data[0].data[i][6];
        const komponen_tarif = data[0].data[i][7];
        const tarif_komponen = data[0].data[i][8];
        const grand_total = data[0].data[i][9];
        const mode = data[0].data[i][10];
        const ruangan_uuid = data[0].data[i][11];
        const harga_bed = data[0].data[i][12];
        const status = data[0].data[i][13];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!tindakan_uuid || tindakan_uuid == undefined) {
          error.push("Tindakan UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!jenis_tarif || jenis_tarif == undefined) {
          error.push("Jenis Tarif Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!organization_uuid || organization_uuid == undefined) {
          error.push("Organization UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!penjamin_uuid || penjamin_uuid == undefined) {
          error.push("Penjamin UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!komponen_tarif || komponen_tarif == undefined) {
          error.push("Komponen Tarif Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!tarif_komponen || tarif_komponen == undefined) {
          error.push("Tarif Komponen Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!grand_total || grand_total == undefined) {
          error.push("Grand Total Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!mode || mode == undefined) {
          error.push("Mode Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!ruangan_uuid || ruangan_uuid == undefined) {
          error.push("Ruangan UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!harga_bed || harga_bed == undefined) {
          error.push("Harga Bed Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Lokasi Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          tindakan_uuid: tindakan_uuid,
          jenis_tarif: jenis_tarif,
          name: name,
          organization_uuid: organization_uuid,
          penjamin_uuid: penjamin_uuid,
          komponen_tarif: komponen_tarif,
          tarif_komponen: +tarif_komponen,
          grand_total: +grand_total,
          mode: mode,
          ruangan_uuid: ruangan_uuid,
          harga_bed: +harga_bed,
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
        TarifValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      for (let i = 0; i < dataValidZod.length; i++) {
        await TarifRepository.addTarif(dataValidZod[i]);
      }
      return successResponse("Data berhasil diimport!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Tarif by UUID
  static async getTarifById(uuid) {
    try {
      const tarif = await TarifRepository.findTarif(uuid);
      return successResponse("Tarif berhasil didapatkan!", tarif);
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  static async searchTarif(query, page, pageSize) {
    try {
      const result = await TarifRepository.searchTarif(query, page, pageSize);
      return successResponse("Tarif berhasil didapatkan!", result.tarifList, {
        currentPage: result.paginationInfo.currentPage,
        totalPages: result.paginationInfo.totalPages,
        limit: result.paginationInfo.limit,
        totalItems: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }

  // Delete a Tarif by UUID
  static async deleteTarif(uuid) {
    try {
      await TarifRepository.deleteTarif(uuid);
      return successResponse("Tarif berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message);
    }
  }
}
