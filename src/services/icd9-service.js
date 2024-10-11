import ICD9Repository from "../repositories/icd9-repository.js";
import ICD9Validation from "../validations/icd9-validation.js";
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
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import Utils from "../helpers/utils.js";
import { ZodError } from "zod";
import Result from "../response/result.js";

export default class ICD9Service {
  static async createICD9(data) {
    const validationResult = ZodValidator.validate(ICD9Validation.CREATE, data);

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeIcd9 = await ICD9Repository.findICD9ByCode(data.code);

    if (existingCodeIcd9) {
      throw new ConflictException();
    }

    await ICD9Repository.addICD9(data);
    return successResponse(messageSuccessSave);
  }

  static async updateICD9(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(ICD9Validation.UPDATE, data);

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingIcd9 = await ICD9Repository.findICD9ById(uuid);
    if (!existingIcd9) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingIcd9.code) {
        const existingCodeIcd9 = await ICD9Repository.findICD9ByCode(data.code);
        if (existingCodeIcd9) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }
    await ICD9Repository.updateICD9(existingIcd9, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllICD9(name, page, pageSize) {
    const result = await ICD9Repository.getAllICD9(name, page, pageSize);
    return successResponse(messageSuccessShow, result.icd9List, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllICD9ByUuids(uuids) {
    const result = await ICD9Repository.getAllICD9ByUuids(uuids);
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getICD9ByName(name) {
    const result = await ICD9Repository.getICD9ByName(name);
    if (!result) {
      return;
    }
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async exportICD9() {
    const result = await ICD9Repository.exportICD9();
    return successResponse(messageSuccessExport, result);
  }

  static async importICD9(filePath) {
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

      try {
        const validationResult = ZodValidator.validate(ICD9Validation.CREATE, {
          code: code,
          name: name,
          status: true,
        });

        await ICD9Repository.addICD9(validationResult);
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
                field: err.path,
                message: err.message,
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

  static async getAllICD9Aktif() {
    const result = await ICD9Repository.getAllICD9Aktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getICD9ById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const existingIcd9 = await ICD9Repository.findICD9ById(uuid);
    if (!existingIcd9) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }
    return successResponse(messageSuccessShow, existingIcd9);
  }

  static async searchICD9(query, page, pageSize) {
    const result = await ICD9Repository.searchICD9(query, page, pageSize);

    return successResponse(messageSuccessShow, result.icd9List, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async deleteICD9(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorDelete);
    }

    const existingIcd9 = await ICD9Repository.findICD9ById(uuid);
    if (!existingIcd9) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await ICD9Repository.deleteICD9(existingIcd9);
    return successResponse(messageSuccessDelete);
  }
}
