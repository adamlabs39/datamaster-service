import ValidationException from "../errors/validation-exception.js";
import OrganizationRepository from "../repositories/organization-repository.js";
import OrganizationValidation from "../validations/organization-validation.js";
import ZodValidator from "../validations/validator.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import SatuSehatId from "../helpers/axios-instance.js";

export default class OrganizationService {
  // Create a new Organization
  static async createOrganization(data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      OrganizationValidation.CREATE,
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
      await NakesRepository.addNakes({ ...data, satu_sehat_id: null });
      // Create a new Organization
      await OrganizationRepository.addOrganization(data);

      return successResponse("Data berhasil dibuat!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Export all Organization
  static async exportOrganization() {
    try {
      const result = await OrganizationRepository.exportOrganization();
      return successResponse("Export data berhasil", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Import all Organization
  static async importOrganization(filePath) {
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
        const kode = data[0].data[i][2];
        const name = data[0].data[i][3];
        const phone = String(data[0].data[i][4]);
        const email = data[0].data[i][5];
        const url = data[0].data[i][6];
        const address_uuid = data[0].data[i][7];
        const part_of_name = data[0].data[i][8];
        const part_of = data[0].data[i][9];
        const satu_sehat_id = data[0].data[i][10];
        const status = data[0].data[i][11];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kode || kode == undefined) {
          error.push("Kode Organization Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push(
            "Name Organization UUID Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (!phone || phone == undefined) {
          error.push("Phone Organization Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!email || email == undefined) {
          error.push("Email Organization Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!url || url == undefined) {
          error.push("URL Organization Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!address_uuid || address_uuid == undefined) {
          error.push("Address UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!satu_sehat_id || satu_sehat_id == undefined) {
          error.push("Satu Sehat ID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Organization Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          code: kode,
          name: name,
          phone: phone,
          email: email,
          url: url,
          address_uuid: address_uuid,
          status: status,
          part_of: part_of,
          part_of_name: part_of_name,
          satu_sehat_id: satu_sehat_id,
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
        OrganizationValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await OrganizationRepository.addOrganization(dataValidZod[i]);
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse("Data berhasil diimport!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Update a Organization by UUID
  static async updateOrganization(uuid, data) {
    // Validate the data using Zod schema
    const validationResult = ZodValidator.validate(
      OrganizationValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException(
        "Validation error",
        validationResult.errors
      );
    }
    try {
      // Update the existing Organization
      await OrganizationRepository.updateOrganization(uuid, data);

      return successResponse("Data berhasil diubah!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Organization
  static async getAllOrganization(page, pageSize) {
    try {
      const result = await OrganizationRepository.getAllOrganization(
        page,
        pageSize
      );
      return successResponse(
        "Data berhasil didapatkan!",
        result.organizationList,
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
  // Get all Organization
  static async getAllOrganizationAktif() {
    try {
      const result = await OrganizationRepository.getAllOrganizationAktif();
      return successResponse("Data berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Get all Organization
  static async getAllOrganizationAktif() {
    try {
      const result = await OrganizationRepository.getAllOrganizationAktif();

      // console.log(result);

      return successResponse("Data berhasil didapatkan!", result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Find a Organization by UUID
  static async getOrganizationById(uuid) {
    try {
      const organization = await OrganizationRepository.findOrganization(uuid);
      return successResponse("Data berhasil didapatkan!", organization);
    } catch (error) {
      console.log(error);
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Search a Organization by Name
  static async searchOrganization(query, page, pageSize) {
    try {
      const result = await OrganizationRepository.searchOrganization(
        query,
        page,
        pageSize
      );

      return successResponse(
        "Data berhasil didapatkan!",
        result.organizationList,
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

  // Delete a Organization by UUID
  static async deleteOrganization(uuid) {
    try {
      await OrganizationRepository.deleteOrganization(uuid);
      return successResponse("Data berhasil dihapus!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }
}
