import ValidationException from "../errors/validation-exception.js";
import OrganizationRepository from "../repositories/organization-repository.js";
import OrganizationValidation from "../validations/organization-validation.js";
import ZodValidator from "../validations/validator.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import SatuSehatId from "../helpers/axios-instance.js";
import {
  messageErrorConflict,
  messageErrorDataNotFound,
  messageErrorDelete,
  messageErrorEdit,
  messageErrorShow,
  messageErrorUuidNotValid,
  messageSuccessDelete,
  messageSuccessEdit,
  messageSuccessExport,
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import ConflictException from "../errors/conflict-exception.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class OrganizationService {
  static async createOrganization(data) {
    const validationResult = ZodValidator.validate(
      OrganizationValidation.CREATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCode = await OrganizationRepository.findOrganizationByCode(
      data.code
    );
    if (existingCode) {
      throw new ConflictException();
    }

    // const existingSatuSehatId =
    //   await OrganizationRepository.findOrganizationBySatuSehatID(data.code);
    await OrganizationRepository.addOrganization({
      ...data,
      satu_sehat_id: null,
      address_uuid: "0191ff17-524c-74c0-b24d-98c8b3b01f01",
    });
    return successResponse(messageSuccessSave);
  }

  static async exportOrganization() {
    const result = await OrganizationRepository.exportOrganization();
    return successResponse(messageSuccessExport, result);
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

  static async updateOrganization(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit);
    }

    const validationResult = ZodValidator.validate(
      OrganizationValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingOrganization =
      await OrganizationRepository.findOrganizationByUuid(uuid);
    if (!existingOrganization) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingOrganization.code) {
        const existingCode =
          await OrganizationRepository.findOrganizationByCode(data.code);
        if (existingCode) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await OrganizationRepository.updateOrganization(existingOrganization, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllOrganization(name, page, pageSize) {
    const result = await OrganizationRepository.getAllOrganization(
      name,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.organizationList, {
      page: result.paginationInfo.totalPages,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllOrganizationAktif() {
    const result = await OrganizationRepository.getAllOrganizationAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getOrganizationById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const result = await OrganizationRepository.findOrganizationByUuid(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }
    return successResponse(messageSuccessShow, result);
  }

  static async deleteOrganization(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const result = await PenjaminRepository.findPenjaminById(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }
    await OrganizationRepository.deleteOrganization(result);
    return successResponse(messageSuccessDelete);
  }
}
