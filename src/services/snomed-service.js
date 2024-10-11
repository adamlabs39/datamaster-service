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
import SnomedValidation from "../validations/snomed-validation.js";
import SnomedRepository from "../repositories/snomed-repository.js";

export default class SnomedService {
  static async createSnomed(data) {
    const validationResult = ZodValidator.validate(
      SnomedValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeSnomed = await SnomedRepository.findSnomedByCode(
      data.code
    );

    if (existingCodeSnomed) {
      throw new ConflictException();
    }

    await SnomedRepository.addSnomed(data);
    return successResponse(messageSuccessSave);
  }

  static async updateSnomed(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      SnomedValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingSnomed = await SnomedRepository.findSnomedById(uuid);
    if (!existingSnomed) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingSnomed.code) {
        const existingCodeSnomed = await SnomedRepository.findSnomedByCode(
          data.code
        );
        if (existingCodeSnomed) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }
    await SnomedRepository.updateSnomed(existingSnomed, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllSnomed(name, page, pageSize) {
    const result = await SnomedRepository.getAllSnomed(name, page, pageSize);
    return successResponse(messageSuccessShow, result.snomedList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllSnomedByUuids(uuids) {
    const result = await SnomedRepository.getAllSnomedByUuids(uuids);
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getSnomedByName(name) {
    const result = await SnomedRepository.getSnomedByName(name);
    if (!result) {
      return;
    }
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async exportSnomed() {
    const result = await SnomedRepository.exportSnomed();
    return successResponse(messageSuccessExport, result);
  }

  static async importSnomed(filePath) {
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
        const validationResult = ZodValidator.validate(
          SnomedValidation.CREATE,
          {
            code: code,
            name: name,
            status: true,
          }
        );

        await SnomedRepository.addSnomed(validationResult);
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

  static async getAllSnomedAktif() {
    const result = await SnomedRepository.getAllSnomedAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getSnomedById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const existingSnomed = await SnomedRepository.findSnomedById(uuid);
    if (!existingSnomed) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }
    return successResponse(messageSuccessShow, existingSnomed);
  }

  static async searchSnomed(query, page, pageSize) {
    const result = await SnomedRepository.searchSnomed(query, page, pageSize);

    return successResponse(messageSuccessShow, result.SnomedList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async deleteSnomed(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorDelete);
    }

    const existingSnomed = await SnomedRepository.findSnomedById(uuid);
    if (!existingSnomed) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await SnomedRepository.deleteSnomed(existingSnomed);
    return successResponse(messageSuccessDelete);
  }
}
