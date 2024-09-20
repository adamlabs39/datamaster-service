import KategoriRuanganRepository from "../repositories/kategori_ruangan-repository.js";
import KategoriRuanganValidation from "../validations/kategori_ruangan-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import {
  messageErrorConflict,
  messageErrorDataNotFound,
  messageErrorDelete,
  messageErrorEdit,
  messageErrorSave,
  messageErrorShow,
  messageErrorUuidNotValid,
  messageSuccessDelete,
  messageSuccessEdit,
  messageSuccessExport,
  messageSuccessImport,
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import ConflictException from "../errors/conflict-exception.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import Result from "../response/result.js";
import { ZodError } from "zod";

export default class KategoriRuanganService {
  static async createKategoriRuangan(data) {
    const validationResult = ZodValidator.validate(
      KategoriRuanganValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeKR =
      await KategoriRuanganRepository.findKategoriRuanganByCode(data.code);

    if (existingCodeKR) {
      ConflictException();
    }

    await KategoriRuanganRepository.addKategoriRuangan(data);
    return successResponse(messageSuccessSave);
  }

  static async updateKategoriRuangan(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      KategoriRuanganValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingKR = await KategoriRuanganRepository.findKategoriRuanganById(
      uuid
    );
    if (!existingKR) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingKR.code) {
        const existingCodeKR =
          await KategoriRuanganRepository.findKategoriRuanganByCode(data.code);
        if (existingCodeKR) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await KategoriRuanganRepository.updateKategoriRuangan(existingKR, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllKategoriRuanganByUuids(uuids) {
    const result = await KategoriRuanganRepository.getAllKategoriRuanganByUuids(
      uuids
    );
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getAllKategoriRuangan(name, page, pageSize) {
    const result = await KategoriRuanganRepository.getAllKategoriRuangan(
      name,
      parseInt(page) || 1,
      parseInt(pageSize) || 10
    );
    return successResponse(messageSuccessShow, result.kategoriRuanganList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllKategoriRuanganAktif() {
    const result = await KategoriRuanganRepository.getAllKategoriRuanganAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async exportKategoriRuangan() {
    const result = await KategoriRuanganRepository.exportKategoriRuangan();
    return successResponse(messageSuccessExport, result);
  }

  // Import all KategoriRuangan
  static async importKategoriRuangan(faskesUuid, filePath) {
    let mError = [];
    let total_import = 0;
    let success = 0;
    let failed = 0;

    const fileBuffer = await fs.readFile(filePath);

    const data = xlsx.parse(fileBuffer);
    total_import = data[0].data.length - 1;

    for (let i = 1; i < data[0].data.length; i++) {
      const no = data[0].data[i][0];
      const code = data[0].data[i][1];
      const name = data[0].data[i][2];
      const status = data[0].data[i][3];

      try {
        const validationResult = ZodValidator.validate(
          KategoriRuanganValidation.CREATE,
          {
            code: code,
            name: name,
            status: status != undefined ? status : true,
          }
        );

        await KategoriRuanganRepository.addKategoriRuangan({
          faskes_uuid: faskesUuid,
          ...validationResult,
        });

        success++;
      } catch (e) {
        if (e instanceof ZodError) {
          e.errors.forEach((err) => {
            mError.push({
              row: no,
              field: err.path.join("."),
              message: err.message,
            });
          });
        } else {
          e.errors.forEach((err) => {
            mError.push({
              row: no,
              field: err.path ?? "Unknown",
              message: err.message ?? messageErrorSave,
            });
          });
        }
        failed++;
      }
    }

    return Result.responseMessagePayload(messageSuccessImport, {
      total_import: total_import,
      success: success,
      failed: failed,
      errors: mError,
    });
  }

  static async getKategoriRuanganById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow, messageErrorUuidNotValid);
    }

    const existingKR = await KategoriRuanganRepository.findKategoriRuanganById(
      uuid
    );

    if (!existingKR) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }
    return successResponse(messageSuccessShow, kategoriRuangan);
  }

  static async searchKategoriRuangan(query, page, pageSize) {
    const result = await KategoriRuanganRepository.searchKategoriRuangan(
      query,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.kategoriRuanganList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async deleteKategoriRuangan(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingKR = await KategoriRuanganRepository.findKategoriRuanganById(
      uuid
    );
    if (!existingKR) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await KategoriRuanganRepository.deleteKategoriRuangan(existingKR);
    return successResponse(messageSuccessDelete);
  }
}
