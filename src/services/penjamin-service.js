import PenjaminRepository from "../repositories/penjamin-repository.js";
import PenjaminValidation from "../validations/penjamin-validation.js";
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
import { ZodError } from "zod";
import Result from "../response/result.js";

export default class PenjaminService {
  static async createPenjamin(data) {
    const validationResult = ZodValidator.validate(
      PenjaminValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({
        message: messageErrorSave,
        errors: validationResult.errors,
      });
    }

    const existingCodePenjamin = await PenjaminRepository.findPenjaminByCode(
      data.code
    );

    if (existingCodePenjamin) {
      throw new ConflictException();
    }

    await PenjaminRepository.addPenjamin(data);
    return successResponse(messageSuccessSave);
  }

  static async updatePenjamin(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit);
    }

    const validationResult = ZodValidator.validate(
      PenjaminValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({
        message: messageErrorSave,
        errors: validationResult.errors,
      });
    }

    const existingPenjamin = await PenjaminRepository.findPenjaminById(uuid);
    if (!existingPenjamin) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingPenjamin.code) {
        const existingCodePenjamin =
          await PenjaminRepository.findPenjaminByCode(data.code);
        if (existingCodePenjamin) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await PenjaminRepository.updatePenjamin(existingPenjamin, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllPenjaminByUuids(allPenjaminUuids) {
    const result = await PenjaminRepository.getAllPenjaminByUuids(
      allPenjaminUuids
    );
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getAllPenjamin(name, page, pageSize) {
    const result = await PenjaminRepository.getAllPenjamin(
      name,
      parseInt(page) || 1,
      parseInt(pageSize) || 10
    );
    return successResponse(messageSuccessShow, result.penjaminList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllPenjaminAktif() {
    const result = await PenjaminRepository.getAllPenjaminAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getPenjaminById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const result = await PenjaminRepository.findPenjaminById(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorShow);
    }
    return successResponse(messageSuccessShow, result);
  }

  static async getAllPenjaminAktif() {
    const penjaminList = await PenjaminRepository.getAllPenjaminAktif();
    return successResponse(messageSuccessShow, penjaminList);
  }

  static async searchPenjamin(query, page, pageSize) {
    const result = await PenjaminRepository.searchPenjamin(
      query,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.penjaminList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async exportPenjamin() {
    const result = await PenjaminRepository.exportPenjamin();
    return successResponse(messageSuccessExport, result);
  }

  static async importPenjamin(faskesUuid, filePath) {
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
      const phone = data[0].data[i][3];
      const address = data[0].data[i][4];

      try {
        const validationResult = ZodValidator.validate(
          PenjaminValidation.CREATE,
          {
            code: code,
            name: name,
            phone: String(phone) ?? null,
            address: address ?? null,
            status: true,
          }
        );

        await PenjaminRepository.addPenjamin({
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
          if (e.errors) {
            e.errors.forEach((err) => {
              mError.push({
                row: no,
                field: err.path ?? "Unknown",
                message: err.message ?? messageErrorSave,
              });
            });
          } else {
            mError.push({
              row: no,
              message: messageErrorSave,
            });
          }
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

  static async deletePenjamin(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const dataPenjamin = await PenjaminRepository.findPenjaminById(uuid);
    if (!dataPenjamin) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }
    await PenjaminRepository.deletePenjamin(dataPenjamin);
    return successResponse(messageSuccessDelete);
  }
}
