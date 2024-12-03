import FaskesValidation from "../validations/faskes-validation.js";
import FaskesRepository from "../repositories/faskes-repository.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import ConflictException from "../errors/conflict-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import {
  messageErrorConflict,
  messageErrorDataNotFound,
  messageErrorDelete,
  messageErrorEdit,
  messageErrorImport,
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
import { ZodError } from "zod";
import Result from "../response/result.js";
import path from "path";

export default class FaskesService {
  static async createFaskes(data) {
    const validationResult = ZodValidator.validate(
      FaskesValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({
        message: messageErrorSave,
        error: validationResult.errors,
      });
    }

    const existingCodeFaskes = await FaskesRepository.findFaskesByCode(
      data.code
    );

    if (existingCodeFaskes) {
      throw new ConflictException();
    }

    await FaskesRepository.addFaskes(data);
    return successResponse(messageSuccessSave);
  }

  static async updateFaskes(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit);
    }

    const validationResult = ZodValidator.validate(
      FaskesValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ error: validationResult.errors });
    }

    const existingFaskes = await FaskesRepository.findFaskesById(uuid);
    if (!existingFaskes) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingFaskes.code) {
        const existingCodeFaskes = await FaskesRepository.findFaskesByCode(
          data.code
        );
        if (existingCodeFaskes) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await FaskesRepository.updateFaskes(existingFaskes, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllFaskes(name, page, pageSize) {
    const pages = Number(page) || 1;
    const limit = Number(pageSize) || 10;
    const result = await FaskesRepository.getAllFaskes(name, pages, limit);
    return successResponse(messageSuccessShow, result.faskesList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllFaskesAktif() {
    const result = await FaskesRepository.getAllFaskesAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getFaskesById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }
    const faskes = await FaskesRepository.findFaskesById(uuid);
    if (!faskes) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, faskes);
  }

  static async exportFaskes() {
    const result = await FaskesRepository.exportFaskes();
    return successResponse(messageSuccessExport, result);
  }

  static async importFaskes(filePath) {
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
          FaskesValidation.CREATE,
          {
            code: code,
            name: name,
            status: true,
          }
        );

        await FaskesRepository.addFaskes(validationResult);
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

  static async deleteFaskes(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const dataFaskes = await FaskesRepository.findFaskesById(uuid);

    if (!dataFaskes) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await FaskesRepository.deleteFaskes(dataFaskes);
    return successResponse(messageSuccessDelete);
  }

  static async restoreFaskes(uuid) {
    // const result = await FaskesRepository.restoreFaskes(uuid);
    return "Ongoing...";
  }


  static async findAllFaskesIncludeAddressAndPoli(page, pageSize, orderBy){
    const faskesList = await FaskesRepository.findAllFaskesIncludePoliAndAddress(page, pageSize, orderBy);
    return {
      message: "Berhasil menampilkan semua faskes",
      payload: faskesList.faskesList,
      properties: faskesList.paginationInfo
    }
  }
}
