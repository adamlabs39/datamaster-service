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
  messageErrorShow,
  messageSuccessDelete,
  messageSuccessEdit,
  messageSuccessImport,
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import ConflictException from "../errors/conflict-exception.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import ProvinceValidation from "../validations/province-validation.js";
import ProvinceRepository from "../repositories/province-repository.js";
import Result from "../response/result.js";
import { z } from "zod";
import { log } from "console";

export default class ProvinceService {
  static async createProvince(data) {
    const validationResult = ZodValidator.validate(
      ProvinceValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeProvince = await ProvinceRepository.findProvinceByCode(
      data.code
    );
    if (existingCodeProvince) {
      throw new ConflictException();
    }

    await ProvinceRepository.addProvince(data);
    return successResponse(messageSuccessSave);
  }

  static async updateProvince(id, data) {
    const validationResult = ZodValidator.validate(
      ProvinceValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingProvince = await ProvinceRepository.findProvinceById(id);
    if (!existingProvince) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingProvince.code) {
        const existingCodeProvince =
          await ProvinceRepository.findProvinceByCode(data.code);
        if (existingCodeProvince) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await ProvinceRepository.updateProvince(existingProvince, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllProvince() {
    const result = await ProvinceRepository.getAllProvince();
    return successResponse(messageSuccessShow, result);
  }

  static async getAllProvincePaginate(name, page, pageSize) {
    const result = await ProvinceRepository.getAllProvincePaginate(
      name,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.provinceList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  // Import all Province
  static async importProvince(filePath) {
    let dataValid = [];
    let error = [];
    let total_import = 0;
    let success = 0;
    let failed = 0;

    const fileBuffer = await fs.readFile(filePath);

    const data = xlsx.parse(fileBuffer);
    total_import = data[0].data.length - 1;

    for (let i = 1; i < data[0].data.length; i++) {
      const code = data[0].data[i][0];
      const name = data[0].data[i][1];

      if (!code) {
        error.push({ row: i + 1, field: "code", message: "Code kosong" });
        failed++;
        continue;
      }
      if (!name) {
        error.push({ row: i + 1, field: "name", message: "Name kosong" });
        failed++;
        continue;
      }

      try {
        const validationResult = ZodValidator.validate(
          ProvinceValidation.CREATE,
          {
            code: String(code),
            name: name,
          }
        );
        dataValid.push(validationResult);
        success++;
      } catch (validationError) {
        if (validationError instanceof z.ZodError) {
          validationError.errors.forEach((err) => {
            error.push({
              row: i + 1,
              field: err.path.join("."),
              message: err.message,
            });
          });
        } else {
          error.push({
            row: i + 1,
            field: "unknown",
            message: "Terjadi kesalahan validasi yang tidak diketahui",
          });
        }
        failed++;
      }
    }

    for (let i = 0; i < dataValid.length; i++) {
      await ProvinceRepository.addProvince(dataValid[i]);
    }

    return Result.responseMessagePayload(messageSuccessImport, {
      total_import: total_import,
      success: success,
      failed: failed,
      errors: error,
    });
  }

  static async getProvinceById(id) {
    const existingProvince = await ProvinceRepository.findProvinceById(id);
    if (!existingProvince) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, existingProvince);
  }

  static async getProvinceByCode(code) {
    const result = await ProvinceRepository.findProvinceByCode(code);
    if (!result) {
      return;
    }
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getProvinceByName(name) {
    const result = await ProvinceRepository.findProvinceByName(name);
    if (!result) {
      return;
    }
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async deleteProvince(id) {
    const existingProvince = await ProvinceRepository.findProvinceById(id);
    if (!existingProvince) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await ProvinceRepository.deleteProvince(existingProvince);
    return successResponse(messageSuccessDelete);
  }
}
