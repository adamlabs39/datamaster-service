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
import KecamatanValidation from "../validations/kecamatan-validation.js";
import KecamatanRepository from "../repositories/kecamatan-repository.js";
import { z } from "zod";
import Result from "../response/result.js";
import Utils from "../helpers/utils.js";

export default class KecamatanService {
  static async createKecamatan(data) {
    const validationResult = ZodValidator.validate(
      KecamatanValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeKecamatan = await KecamatanRepository.findKecamatanByCode(
      data.code
    );
    if (existingCodeKecamatan) {
      throw new ConflictException();
    }

    await KecamatanRepository.addKecamatan(data);
    return successResponse(messageSuccessSave);
  }

  static async updateKecamatan(id, data) {
    const validationResult = ZodValidator.validate(
      KecamatanValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingKecamatan = await KecamatanRepository.findKecamatanById(id);
    if (!existingKecamatan) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingKecamatan.code) {
        const existingCodeKecamatan =
          await KecamatanRepository.findKecamatanByCode(data.code);
        if (existingCodeKecamatan) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await KecamatanRepository.updateKecamatan(existingKecamatan, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllKecamatan(name, page, pageSize) {
    const result = await KecamatanRepository.getAllKecamatan(
      name,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.kecamatanList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllKecamatanByKabupatenCode(kabupatenCode) {
    const result = await KecamatanRepository.getKecamatanByKabupatenCode(
      kabupatenCode
    );
    return successResponse(messageSuccessShow, result);
  }

  // Import all Kecamatan
  static async importKecamatan(filePath) {
    let error = [];
    let total_import = 0;
    let success = 0;
    let failed = 0;

    const fileBuffer = await fs.readFile(filePath);

    const data = xlsx.parse(fileBuffer);
    total_import = data[0].data.length - 1;

    for (let i = 1; i < data[0].data.length; i++) {
      const code = data[0].data[i][0];
      const kabupatenCode = data[0].data[i][1];
      const name = data[0].data[i][2];

      if (!code) {
        error.push({ row: i + 1, field: "code", message: "Code kosong" });
        failed++;
        continue;
      }
      if (!kabupatenCode) {
        error.push({
          row: i + 1,
          field: "Kabupaten code",
          message: "Kabupaten code kosong",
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
          KecamatanValidation.CREATE,
          {
            code: String(code),
            kabupaten_code: String(kabupatenCode),
            name: name,
          }
        );

        await KecamatanRepository.addKecamatan(validationResult);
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

  static async getKecamatanById(id) {
    const existingKecamatan = await KecamatanRepository.findKecamatanById(id);
    if (!existingKecamatan) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, existingKecamatan);
  }

  static async getKecamatanByCode(code) {
    const result = await KecamatanRepository.findKecamatanByCode(code);
    if (!result) {
      return;
    }
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getKecamatanByName(name, kabupatenCode) {
    const result = await KecamatanRepository.findKecamatanByName(
      name,
      kabupatenCode
    );
    if (!result) {
      return;
    }
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async deleteKecamatan(id) {
    const existingKecamatan = await KecamatanRepository.findKecamatanById(id);
    if (!existingKecamatan) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await KecamatanRepository.deleteKecamatan(existingKecamatan);
    return successResponse(messageSuccessDelete);
  }
}
