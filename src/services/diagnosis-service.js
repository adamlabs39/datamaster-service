import ValidationException from "../errors/validation-exception.js";
import DiagnosisRepository from "../repositories/diagnosis-repository.js";
import DiagnosisValidation from "../validations/diagnosis-validation.js";
import ZodValidator from "../validations/validator.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import ConflictException from "../errors/conflict-exception.js";
import {
  messageErrorConflict,
  messageErrorDataNotFound,
  messageErrorDelete,
  messageErrorEdit,
  messageErrorSave,
  messageErrorShow,
  messageErrorUuidNotValid,
  messageSuccessEdit,
  messageSuccessExport,
  messageSuccessImport,
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import { ZodError } from "zod";
import Result from "../response/result.js";

export default class DiagnosisService {
  static async createDiagnosis(data) {
    const validationResult = ZodValidator.validate(
      DiagnosisValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeDiagnosis = await DiagnosisRepository.findDiagnosisByCode(
      data.code
    );

    if (existingCodeDiagnosis) {
      throw new ConflictException();
    }

    await DiagnosisRepository.addDiagnosis(data);
    return successResponse(messageSuccessSave);
  }

  static async updateDiagnosis(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      DiagnosisValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingDiagnosis = await DiagnosisRepository.findDiagnosisById(uuid);
    if (!existingDiagnosis) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingDiagnosis.code) {
        const existingCodeDiagnosis =
          await DiagnosisRepository.findDiagnosisByCode(data.code);
        if (existingCodeDiagnosis) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await DiagnosisRepository.updateDiagnosis(existingDiagnosis, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllDiagnosis(name, page = 1, pageSize = 10) {
    const result = await DiagnosisRepository.getAllDiagnosis(
      name,
      parseInt(page),
      parseInt(pageSize)
    );
    return successResponse(messageSuccessShow, result.diagnosisList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllDiagnosisAktif() {
    const result = await DiagnosisRepository.getAllDiagnosisAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async exportDiagnosis() {
    const result = await DiagnosisRepository.exportDiagnosis();
    return successResponse(messageSuccessExport, result);
  }

  static async importDiagnosis(filePath) {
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
          DiagnosisValidation.CREATE,
          {
            code: code,
            name: name,
            status: status ?? true,
          }
        );

        await DiagnosisRepository.addDiagnosis(validationResult);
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

  static async getDiagnosisById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }
    const diagnosis = await DiagnosisRepository.findDiagnosisById(uuid);

    if (!diagnosis) {
      throw new NotFoundException(messageErrorEdit, messageErrorUuidNotValid);
    }
    return successResponse(messageSuccessShow, diagnosis);
  }

  static async searchDiagnosis(query, page, pageSize) {
    const result = await DiagnosisRepository.searchDiagnosis(
      query,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.diagnosisList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async deleteDiagnosis(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorDelete);
    }

    const existingDiagnosis = await DiagnosisRepository.findDiagnosisById(uuid);
    if (!existingDiagnosis) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await DiagnosisRepository.deleteDiagnosis(existingDiagnosis);
    return successResponse(messageErrorDelete);
  }
}
