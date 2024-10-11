import RuanganRepository from "../repositories/ruangan-repository.js";
import RuanganValidation from "../validations/ruangan-validation.js";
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
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import { ZodError } from "zod";
import Result from "../response/result.js";
import KategoriRuanganService from "./kategori_ruangan-service.js";

export default class RuanganService {
  static async createRuangan(data) {
    const validationResult = ZodValidator.validate(
      RuanganValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeRuangan = await RuanganRepository.findRuanganByCode(
      data.code
    );
    if (existingCodeRuangan) {
      throw new ConflictException();
    }

    await RuanganRepository.addRuangan(data);
    return successResponse(messageSuccessSave);
  }

  static async updateRuangan(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      RuanganValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingRuangan = await RuanganRepository.findRuanganById(uuid);
    if (!existingRuangan) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingRuangan.code) {
        const existingCodeRuangan = await RuanganRepository.findRuanganByCode(
          data.code
        );
        if (existingCodeRuangan) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await RuanganRepository.updateRuangan(existingRuangan, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllRuanganByUuids(uuids) {
    const result = await RuanganRepository.getAllRuanganByUuids(uuids);
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getAllRuangan(
    name,
    kategori_ruangan_uuid,
    kelas_ruangan,
    page,
    pageSize
  ) {
    if (kategori_ruangan_uuid) {
      const checkUUID = Utils.validateUUID(kategori_ruangan_uuid);
      if (!checkUUID) {
        throw new BadRequestException(
          messageErrorShow,
          messageErrorUuidNotValid
        );
      }
    }

    const result = await RuanganRepository.getAllRuangan(
      name,
      kategori_ruangan_uuid,
      kelas_ruangan,
      parseInt(page) || 1,
      parseInt(pageSize) || 10
    );

    const resultRuangan = Utils.convertSequelizeResultToSnakeCase(
      result.ruanganList
    );

    const katRuanganUuids = resultRuangan.map((r) => r.kategori_ruangan_uuid);

    const katRuanganList =
      await KategoriRuanganService.getAllKategoriRuanganByUuids(
        katRuanganUuids
      );

    const data = resultRuangan.map((r) => {
      const katRuanganName = katRuanganList.find(
        (kr) => r.kategori_ruangan_uuid == kr.uuid
      );
      return {
        ...r,
        kategori_ruangan_name: katRuanganName ? katRuanganName.name : "Unknown",
      };
    });

    const paginationInfo = {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    };

    return Result.responseWithPaginate(messageErrorShow, paginationInfo, data);
  }

  static async getAllRuanganAktif() {
    const result = await RuanganRepository.getAllRuanganAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async exportRuangan() {
    const result = await RuanganRepository.exportRuangan();
    return successResponse(messageSuccessExport, result);
  }

  // Import all Ruangan
  static async importRuangan(faskesUuid, filePath) {
    let mError = [];
    let total_import = 0;
    let success = 0;
    let failed = 0;
    const nameKelasRuangan = ["kelas 1", "kelas 2", "kelas 3", "vip", "vvip"];

    const fileBuffer = await fs.readFile(filePath);

    const data = xlsx.parse(fileBuffer);
    total_import = data[0].data.length - 1;

    for (let i = 1; i < data[0].data.length; i++) {
      const no = data[0].data[i][0];
      const code = data[0].data[i][1];
      const name = data[0].data[i][2];
      const kategoriRuangan = data[0].data[i][3];
      const noRoom = data[0].data[i][4];
      const kelasRuangan = data[0].data[i][5];

      try {
        const { uuid: kategoriRuanganUuid } =
          await KategoriRuanganService.getKategoriRuanganByName(
            kategoriRuangan
          );

        console.log(nameKelasRuangan.indexOf(kelasRuangan.toLowerCase()) + 1);

        const validationResult = ZodValidator.validate(
          RuanganValidation.CREATE,
          {
            code: code,
            name: name,
            no_room: noRoom,
            kategori_ruangan_uuid: kategoriRuanganUuid,
            kelas_ruangan:
              nameKelasRuangan.indexOf(kelasRuangan.toLowerCase()) + 1,
            status: true,
          }
        );

        await RuanganRepository.addRuangan({
          faskes_uuid: faskesUuid,
          ...validationResult,
        });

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
              message: e.message ?? messageErrorSave,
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

  static async getRuanganById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const existingRuangan = await RuanganRepository.findRuanganById(uuid);
    if (!existingRuangan) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, existingRuangan);
  }

  static async deleteRuangan(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingRuangan = await RuanganRepository.findRuanganById(uuid);
    if (!existingRuangan) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await RuanganRepository.deleteRuangan(existingRuangan);
    return successResponse(messageSuccessDelete);
  }
}
