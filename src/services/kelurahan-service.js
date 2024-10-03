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
import KelurahanValidation from "../validations/kelurahan-validation.js";
import KelurahanRepository from "../repositories/kelurahan-repository.js";
import { z } from "zod";
import Result from "../response/result.js";
import Utils from "../helpers/utils.js";

export default class KelurahanService {
  static async createKelurahan(data) {
    const validationResult = ZodValidator.validate(
      KelurahanValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeKelurahan = await KelurahanRepository.findKelurahanByCode(
      data.code
    );
    if (existingCodeKelurahan) {
      throw new ConflictException();
    }

    await KelurahanRepository.addKelurahan(data);
    return successResponse(messageSuccessSave);
  }

  static async updateKelurahan(id, data) {
    const validationResult = ZodValidator.validate(
      KelurahanValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingKelurahan = await KelurahanRepository.findKelurahanById(id);
    if (!existingKelurahan) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingKelurahan.code) {
        const existingCodeKelurahan =
          await KelurahanRepository.findKelurahanByCode(data.code);
        if (existingCodeKelurahan) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await KelurahanRepository.updateKelurahan(existingKelurahan, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllKelurahan(name, page, pageSize) {
    const result = await KelurahanRepository.getAllKelurahan(
      name,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.kelurahanList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllKelurahanByKecamatnCode(kecamatanCode) {
    const result = await KelurahanRepository.getKelurahanByKecamatanCode(
      kecamatanCode
    );
    return successResponse(messageSuccessShow, result);
  }

  // Import all Kelurahan
  static async importKelurahan(filePath) {
    let error = [];
    let total_import = 0;
    let success = 0;
    let failed = 0;

    const fileBuffer = await fs.readFile(filePath);

    const data = xlsx.parse(fileBuffer);
    total_import = data[0].data.length - 1;

    for (let i = 1; i < data[0].data.length; i++) {
      const code = data[0].data[i][0];
      const kecamatanCode = data[0].data[i][1];
      const name = data[0].data[i][2];

      if (!code) {
        error.push({ row: i + 1, field: "code", message: "Code kosong" });
        failed++;
        continue;
      }
      if (!kecamatanCode) {
        error.push({
          row: i + 1,
          field: "Kecamatan code",
          message: "Kecamatan code kosong",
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
          KelurahanValidation.CREATE,
          {
            code: String(code),
            kecamatan_code: String(kecamatanCode),
            name: name,
          }
        );

        await KelurahanRepository.addKelurahan(validationResult);
        success++;
      } catch (e) {
        console.log(e);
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

  static async getKelurahanById(id) {
    const existingKelurahan = await KelurahanRepository.findKelurahanById(id);
    if (!existingKelurahan) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, existingKelurahan);
  }

  static async getKelurahanByName(name, kecamatanCode) {
    const result = await KelurahanRepository.findKelurahanByName(
      name,
      kecamatanCode
    );
    if (!result) {
      return;
    }
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getKelurahanByCode(code) {
    const result = await KelurahanRepository.findKelurahanByCode(code);
    if (!result) {
      return;
    }
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async deleteKelurahan(id) {
    const existingKelurahan = await KelurahanRepository.findKelurahanById(id);
    if (!existingKelurahan) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await KelurahanRepository.deleteKelurahan(existingKelurahan);
    return successResponse(messageSuccessDelete);
  }
}
