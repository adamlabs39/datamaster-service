import KategoriRuanganRepository from "../repositories/kategori_ruangan-repository.js";
import KategoriRuanganValidation from "../validations/kategori_ruangan-validation.js";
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
import Result from "../response/result.js";
import { ZodError } from "zod";
import { generateSuccessResponse } from "../helpers/generate-message.js";
import { isThereDuplicate } from "../helpers/helper.js";

export default class KategoriRuanganService {
  static async createKategoriRuangan(data) {
    const validationResult = ZodValidator.validate(
      KategoriRuanganValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeKR =
      await KategoriRuanganRepository.findKategoriRuanganByCode(data.code);

    if (existingCodeKR) {
      ConflictException();
    }

    await KategoriRuanganRepository.addKategoriRuangan(data);
    return successResponse(messageSuccessSave);
  }

  static async updateKategoriRuangan(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      KategoriRuanganValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingKR = await KategoriRuanganRepository.findKategoriRuanganById(
      uuid
    );
    if (!existingKR) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingKR.code) {
        const existingCodeKR =
          await KategoriRuanganRepository.findKategoriRuanganByCode(data.code);
        if (existingCodeKR) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await KategoriRuanganRepository.updateKategoriRuangan(existingKR, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllKategoriRuanganByUuids(uuids) {
    const result = await KategoriRuanganRepository.getAllKategoriRuanganByUuids(
      uuids
    );

    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getKategoriRuanganByName(name) {
    const result = await KategoriRuanganRepository.getKategoriRuanganByName(
      name
    );
    if (!result) {
      throw new NotFoundException(messageErrorDataNotFound);
    }
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getAllKategoriRuangan(name, page, pageSize) {
    const result = await KategoriRuanganRepository.getAllKategoriRuangan(
      name,
      parseInt(page) || 1,
      parseInt(pageSize) || 10
    );
    return successResponse(messageSuccessShow, result.kategoriRuanganList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllKategoriRuanganAktif() {
    const result = await KategoriRuanganRepository.getAllKategoriRuanganAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async exportKategoriRuangan() {
    const result = await KategoriRuanganRepository.exportKategoriRuangan();
    return successResponse(messageSuccessExport, result);
  }

  // Import all KategoriRuangan
  static async importKategoriRuangan(faskesUuid, filePath) {
    const fileBuffer = await fs.readFile(filePath);
    let data = xlsx.parse(fileBuffer);
    data[0].data.shift();
    data = data[0].data.filter(d => d.length !==0);
    const kategoriRuanganList = data.map(r => {
      return {
        faskes_uuid: faskesUuid,
        code: r[1],
        name: r[2],
        status: true
      }
    });
    isThereDuplicate(kategoriRuanganList.map(kl => kl.code.toLowerCase()), "code");
    ZodValidator.validate(KategoriRuanganValidation.IMPORT, kategoriRuanganList);
    await KategoriRuanganRepository.saveAll(kategoriRuanganList);
    return generateSuccessResponse("Berhasil import kategori ruangan");
  }

  static async getKategoriRuanganById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow, messageErrorUuidNotValid);
    }

    const existingKR = await KategoriRuanganRepository.findKategoriRuanganById(
      uuid
    );

    if (!existingKR) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }
    return successResponse(messageSuccessShow, existingKR);
  }

  static async deleteKategoriRuangan(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingKR = await KategoriRuanganRepository.findKategoriRuanganById(
      uuid
    );
    if (!existingKR) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await KategoriRuanganRepository.deleteKategoriRuangan(existingKR);
    return successResponse(messageSuccessDelete);
  }
}
