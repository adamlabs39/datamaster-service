import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import { parseData, parseDateString } from "../helpers/date-parsing.js";
import SatuSehatId from "../helpers/axios-instance.js";
import PegawaiRepository from "../repositories/pegawai-repository.js";
import PegawaiValidation from "../validations/pegawai-validation.js";
import {
  messageErrorConflict,
  messageErrorDataNotFound,
  messageErrorDelete,
  messageErrorEdit,
  messageErrorIdNotFound,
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
import Utils from "../helpers/utils.js";
import NotFoundException from "../errors/notfound-exception.js";
import BadRequestException from "../errors/bad_request-exception.js";
import ConflictException from "../errors/conflict-exception.js";
import Result from "../response/result.js";
import { ZodError } from "zod";

export default class PegawaiService {
  static async createPegawai(data) {
    const resultParsing = parseData(data);
    const validationResult = ZodValidator.validate(
      PegawaiValidation.CREATE,
      resultParsing
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingNikPegawai = await PegawaiRepository.findPegawaiByNIK(
      data.nik
    );

    if (existingNikPegawai) {
      throw new ConflictException();
    }

    // const satu_sehat_id = await SatuSehatId.getSatuSehatIdByNik(data.nik);
    await PegawaiRepository.addPegawai({ ...resultParsing });
    return successResponse(messageSuccessSave);
  }

  static async updatePegawai(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const resultParsing = parseData(data);

    const validationResult = ZodValidator.validate(
      PegawaiValidation.UPDATE,
      resultParsing
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingPegawai = await PegawaiRepository.findPegawaiById(uuid);
    if (!existingPegawai) {
      throw new NotFoundException(messageErrorEdit, messageErrorIdNotFound);
    }

    if (resultParsing.nik) {
      if (resultParsing.nik != existingPegawai.nik) {
        const existingNikPegawai = await PegawaiRepository.findPegawaiByNIK(
          resultParsing.nik
        );
        if (existingNikPegawai) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await PegawaiRepository.updatePegawai(existingPegawai, resultParsing);
    return successResponse(messageSuccessEdit);
  }

  static async getAllPegawai(name, page, pageSize) {
    const result = await PegawaiRepository.getAllPegawai(
      name,
      parseInt(page) || 1,
      parseInt(pageSize) || 10
    );
    return successResponse(messageSuccessShow, result.pegawaiList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllPegawaiAktif() {
    const result = await PegawaiRepository.getAllPegawaiAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getPegawaiByUuid(uuid) {
    const result = await PegawaiRepository.findPegawaiByUuid(uuid);
    if (!result) {
      return;
    }
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getPegawaiByName(name) {
    const result = await PegawaiRepository.findPegawaiName(name);
    if (!result) {
      throw new NotFoundException(
        "Pegawai tidak ditemukan atau belum terdaftar",
        messageErrorDataNotFound
      );
    }
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getPegawaiById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }
    const pegawai = await PegawaiRepository.findPegawaiById(uuid);
    if (!pegawai) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, pegawai);
  }

  static async getAllPegawaiAktif() {
    const pegawaiList = await PegawaiRepository.getAllPegawaiAktif();
    return successResponse(messageSuccessShow, pegawaiList);
  }

  static async exportPegawai() {
    const result = await PegawaiRepository.exportPegawai();
    return successResponse(messageSuccessExport, result);
  }

  static async importPegawai(faskesUuid, filePath) {
    let mError = [];
    let total_import = 0;
    let success = 0;
    let failed = 0;

    const fileBuffer = await fs.readFile(filePath);

    const data = xlsx.parse(fileBuffer);
    total_import = data[0].data.length - 1;

    for (let i = 1; i < data[0].data.length; i++) {
      const no = data[0].data[i][0];
      const tipe = data[0].data[i][1];
      const firstTitle = data[0].data[i][2];
      const name = data[0].data[i][3];
      const lastTitle = data[0].data[i][4];
      const nik = data[0].data[i][5];
      const tglLahir = data[0].data[i][6];
      const gender = data[0].data[i][7];

      try {
        const data = {
          name: name,
          nik: String(nik),
          tipe: tipe.toLowerCase() === "nakes" ? 1 : 2,
          first_title: firstTitle,
          last_title: lastTitle,
          tanggal_lahir: parseDateString(tglLahir),
          gender: gender,
          status: true,
        };

        const validationResult = ZodValidator.validate(
          PegawaiValidation.CREATE,
          data
        );

        await PegawaiRepository.addPegawai({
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

  static async deletePegawai(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorDelete);
    }

    const existingPegawai = await PegawaiRepository.findPegawaiById(uuid);
    if (!existingPegawai) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await PegawaiRepository.deletePegawai(existingPegawai);
    return successResponse(messageSuccessDelete);
  }
}
