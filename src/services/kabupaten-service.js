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
  messageErrorShow,
  messageSuccessDelete,
  messageSuccessEdit,
  messageSuccessImport,
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import ConflictException from "../errors/conflict-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import KabupatenValidation from "../validations/kabupaten-validation.js";
import KabupatenRepository from "../repositories/kabupaten-repository.js";
import Result from "../response/result.js";
import { z } from "zod";
import Utils from "../helpers/utils.js";

export default class KabupatenService {
  static async createKabupaten(data) {
    const validationResult = ZodValidator.validate(
      KabupatenValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeKabupaten = await KabupatenRepository.findKabupatenByCode(
      data.code
    );
    if (existingCodeKabupaten) {
      throw new ConflictException();
    }

    await KabupatenRepository.addKabupaten(data);
    return successResponse(messageSuccessSave);
  }

  static async updateKabupaten(id, data) {
    const validationResult = ZodValidator.validate(
      KabupatenValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingKabupaten = await KabupatenRepository.findKabupatenById(id);
    if (!existingKabupaten) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingKabupaten.code) {
        const existingCodeKabupaten =
          await KabupatenRepository.findKabupatenByCode(data.code);
        if (existingCodeKabupaten) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await KabupatenRepository.updateKabupaten(existingKabupaten, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllKabupaten(name, page, pageSize) {
    const result = await KabupatenRepository.getAllKabupaten(
      name,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.kabupatenList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllKabupatenByProvinceCode(provinsiCode) {
    const result = await KabupatenRepository.getKabupatenByProvinceCode(
      provinsiCode
    );
    return successResponse(messageSuccessShow, result);
  }

  // Import all Kabupaten
  static async importKabupaten(filePath) {
    let error = [];
    let total_import = 0;
    let success = 0;
    let failed = 0;

    const fileBuffer = await fs.readFile(filePath);

    const data = xlsx.parse(fileBuffer);
    total_import = data[0].data.length - 1;

    for (let i = 1; i < data[0].data.length; i++) {
      const code = data[0].data[i][0];
      const provinsiCode = data[0].data[i][1];
      const name = data[0].data[i][2];

      if (!code) {
        error.push({ row: i + 1, field: "code", message: "Code kosong" });
        failed++;
        continue;
      }
      if (!provinsiCode) {
        error.push({
          row: i + 1,
          field: "Provinsi code",
          message: "Provinsi code kosong",
        });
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
          KabupatenValidation.CREATE,
          {
            code: String(code),
            provinsi_code: String(provinsiCode),
            name: name,
          }
        );

        await KabupatenRepository.addKabupaten(validationResult);
        success++;
      } catch (e) {
        if (e instanceof z.ZodError) {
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
            message: "Terjadi kesalahan saat menyimpan ke database",
          });
        }
        failed++;
      }
    }

    return Result.responseMessagePayload(messageSuccessImport, {
      total_import: total_import,
      success: success,
      failed: failed,
      errors: error,
    });
  }

  static async getKabupatenById(id) {
    const existingKabupaten = await KabupatenRepository.findKabupatenById(id);
    if (!existingKabupaten) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, existingKabupaten);
  }

  static async getKabupatenByCode(code) {
    const result = await KabupatenRepository.findKabupatenByCode(code);
    if (!result) {
      return;
    }
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getKabupatenByName(name, provCode) {
    const result = await KabupatenRepository.findKabupatenByName(
      name,
      provCode
    );
    if (!result) {
      return;
    }
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async deleteKabupaten(id) {
    const existingKabupaten = await KabupatenRepository.findKabupatenById(id);
    if (!existingKabupaten) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await KabupatenRepository.deleteKabupaten(existingKabupaten);
    return successResponse(messageSuccessDelete);
  }
}
