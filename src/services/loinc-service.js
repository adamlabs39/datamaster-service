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
import LoincValidation from "../validations/loinc-validation.js";
import LoincRepository from "../repositories/loinc-repository.js";

export default class LoincService {
  static async createLoinc(data) {
    const validationResult = ZodValidator.validate(
      LoincValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeLoinc = await LoincRepository.findLoincByCode(data.code);

    if (existingCodeLoinc) {
      throw new ConflictException();
    }

    await LoincRepository.addLoinc(data);
    return successResponse(messageSuccessSave);
  }

  static async updateLoinc(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      LoincValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingLoinc = await LoincRepository.findLoincById(uuid);
    if (!existingLoinc) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingLoinc.code) {
        const existingCodeLoinc = await LoincRepository.findLoincByCode(
          data.code
        );
        if (existingCodeLoinc) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }
    await LoincRepository.updateLoinc(existingLoinc, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllLoinc(name, page, pageSize) {
    const result = await LoincRepository.getAllLoinc(name, page, pageSize);
    return successResponse(messageSuccessShow, result.loincList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async exportLoinc() {
    const result = await LoincRepository.exportLoinc();
    return successResponse(messageSuccessExport, result);
  }

  static async importLoinc(filePath) {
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
        if (!code) {
          mError.push({ row: no, field: "code", message: "Code kosong" });
          failed++;
          continue;
        }
        if (!name) {
          mError.push({ row: no, field: "name", message: "Name kosong" });
          failed++;
          continue;
        }
        const validationResult = ZodValidator.validate(LoincValidation.CREATE, {
          code: code,
          name: name,
          status: status ?? true,
        });

        await LoincRepository.addLoinc(validationResult);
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
        } else if (e.name == "SequelizeUniqueConstraintError") {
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

  static async getAllLoincAktif() {
    const result = await LoincRepository.getAllLoincAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getLoincById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const existingLoinc = await LoincRepository.findLoincById(uuid);
    if (!existingLoinc) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }
    return successResponse(messageSuccessShow, existingLoinc);
  }

  static async searchLoinc(query, page, pageSize) {
    const result = await LoincRepository.searchLoinc(query, page, pageSize);

    return successResponse(messageSuccessShow, result.LoincList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async deleteLoinc(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorDelete);
    }

    const existingLoinc = await LoincRepository.findLoincById(uuid);
    if (!existingLoinc) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await LoincRepository.deleteLoinc(existingLoinc);
    return successResponse(messageSuccessDelete);
  }
}
