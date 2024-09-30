import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import {
  messageErrorConflict,
  messageErrorDataNotFound,
  messageErrorDelete,
  messageErrorEdit,
  messageErrorIdNotFound,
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
import Utils from "../helpers/utils.js";
import NotFoundException from "../errors/notfound-exception.js";
import BadRequestException from "../errors/bad_request-exception.js";
import ConflictException from "../errors/conflict-exception.js";
import KategoriGigiValidation from "../validations/kategori_gigi-validation.js";
import KategoriGigiRepository from "../repositories/kategori_gigi-repository.js";
import { ZodError } from "zod";
import Result from "../response/result.js";

export default class KategoriGigiService {
  static async createKategoriGigi(data) {
    const validationResult = ZodValidator.validate(
      KategoriGigiValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeKategoriGigi =
      await KategoriGigiRepository.findKategoriGigiByCode(data.code);
    const existingDisplayKategoriGigi =
      await KategoriGigiRepository.findKategoriGigiByDisplay(data.display);
    const existingNameKategoriGigi =
      await KategoriGigiRepository.findKategoriGigiByName(data.name);

    if (
      existingCodeKategoriGigi ||
      existingDisplayKategoriGigi ||
      existingNameKategoriGigi
    ) {
      throw new ConflictException();
    }

    await KategoriGigiRepository.addKategoriGigi(data);
    return successResponse(messageSuccessSave);
  }

  static async updateKategoriGigi(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      KategoriGigiValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingKategoriGigi =
      await KategoriGigiRepository.findKategoriGigiByUuid(uuid);
    if (!existingKategoriGigi) {
      throw new NotFoundException(messageErrorEdit, messageErrorIdNotFound);
    }

    if (data.code) {
      if (data.code != existingKategoriGigi.code) {
        const existingCodeKategoriGigi =
          await KategoriGigiRepository.findKategoriGigiByCode(data.code);
        if (existingCodeKategoriGigi) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }
    if (data.display) {
      if (data.display != existingKategoriGigi.display) {
        const existingDisplayKategoriGigi =
          await KategoriGigiRepository.findKategoriGigiByCode(data.display);
        if (existingDisplayKategoriGigi) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }
    if (data.name) {
      if (data.name != existingKategoriGigi.name) {
        const existingNameKategoriGigi =
          await KategoriGigiRepository.findKategoriGigiByName(data.name);
        if (existingNameKategoriGigi) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await KategoriGigiRepository.updateKategoriGigi(existingKategoriGigi, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllKategoriGigi(display, page, pageSize) {
    const result = await KategoriGigiRepository.getAllKategoriGigi(
      display,
      parseInt(page) || 1,
      parseInt(pageSize) || 10
    );
    return successResponse(messageSuccessShow, result.kategoriGigiList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllKategoriGigiAktif() {
    const result = await KategoriGigiRepository.getAllKategoriGigiAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getKategoriGigiByUuid(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }
    const existingKategoriGigi =
      await KategoriGigiRepository.findKategoriGigiByUuid(uuid);
    if (!existingKategoriGigi) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, existingKategoriGigi);
  }

  static async getKategoriGigiNameByUuid(uuid) {
    const existingKategoriGigi =
      await KategoriGigiRepository.findKategoriGigiNameByUuid(uuid);

    return Utils.convertSequelizeResultToSnakeCase(existingKategoriGigi).name;
  }

  static async getAllKategoriGigiAktif() {
    const result = await KategoriGigiRepository.getAllKategoriGigiAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async searchKategoriGigi(query, page, pageSize) {
    const result = await KategoriGigiRepository.searchKategoriGigi(
      query,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.kategoriGigiList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async exportKategoriGigi() {
    const result = await KategoriGigiRepository.exportKategoriGigi();
    return successResponse(messageSuccessExport, result);
  }

  static async importKategoriGigi(faskesUuid, filePath) {
    let mError = [];
    let total_import = 0;
    let success = 0;
    let failed = 0;

    const fileBuffer = await fs.readFile(filePath);

    const data = xlsx.parse(fileBuffer);
    total_import = data[0].data.length - 1;

    for (let i = 1; i < data[0].data.length; i++) {
      const no = data[0].data[i][0];
      const reference = data[0].data[i][1];
      const code = data[0].data[i][2];
      const display = data[0].data[i][3];
      const name = data[0].data[i][4];

      try {
        const data = {
          system: reference,
          code: code,
          display: display,
          name: name,
          status: true,
        };

        const validationResult = ZodValidator.validate(
          KategoriGigiValidation.CREATE,
          data
        );

        await KategoriGigiRepository.addKategoriGigi({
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

  static async deleteKategoriGigi(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingKategoriGigi =
      await KategoriGigiRepository.findKategoriGigiByUuid(uuid);
    if (!existingKategoriGigi) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await KategoriGigiRepository.deleteKategoriGigi(existingKategoriGigi);
    return successResponse(messageSuccessDelete);
  }
}
