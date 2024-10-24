import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import { convertDateFormat, parseDateString } from "../helpers/date-parsing.js";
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
import { error } from "console";

export default class PegawaiService {
  static async createPegawai(data) {
    const tanggal_lahir = parseDateString(data.tanggal_lahir);
    data.tanggal_lahir = tanggal_lahir;
    const validationResult = ZodValidator.validate(
      PegawaiValidation.CREATE,
      data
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
    await PegawaiRepository.addPegawai(data);
    return successResponse(messageSuccessSave);
  }

  static async updatePegawai(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    if (data.tanggal_lahir) {
      const tanggal_lahir = parseDateString(data.tanggal_lahir);
      data.tanggal_lahir = tanggal_lahir;
    }

    const validationResult = ZodValidator.validate(
      PegawaiValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingPegawai = await PegawaiRepository.findPegawaiById(uuid);
    if (!existingPegawai) {
      throw new NotFoundException(messageErrorEdit, messageErrorIdNotFound);
    }

    if (data.nik) {
      if (data.nik != existingPegawai.nik) {
        const existingNikPegawai = await PegawaiRepository.findPegawaiByNIK(
          data.nik
        );
        if (existingNikPegawai) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await PegawaiRepository.updatePegawai(existingPegawai, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllPegawai(name, type, page, pageSize) {
    const result = await PegawaiRepository.getAllPegawai(
      name,
      parseInt(type),
      parseInt(page) || 1,
      parseInt(pageSize) || 10
    );

    const data = result.pegawaiList.map((pegawai) => {
      const updatedPegawai = { ...pegawai.dataValues };
      updatedPegawai.tanggal_lahir = convertDateFormat(
        updatedPegawai.tanggal_lahir
      );

      return updatedPegawai;
    });

    return Result.responseWithPaginate(
      messageSuccessShow,
      {
        page: result.paginationInfo.currentPage,
        page_size: result.paginationInfo.limit,
        total: result.totalItems,
      },
      data
    );
  }

  static async getAllPegawaiAktif() {
    const result = await PegawaiRepository.getAllPegawaiAktif();
    const data = this.convertAllPegawaiDates(result);
    return Result.responseMessagePayload(messageSuccessShow, data);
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

    const dataPegawai = { ...pegawai.dataValues };
    const tanggal_lahir = convertDateFormat(dataPegawai.tanggal_lahir);
    dataPegawai.tanggal_lahir = tanggal_lahir;

    return Result.responseMessagePayload(messageSuccessShow, dataPegawai);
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

  static convertAllPegawaiDates(pegawaiList) {
    return pegawaiList.map((pegawai) => {
      // Membuat salinan objek pegawai untuk menghindari mutasi objek asli
      const updatedPegawai = { ...pegawai.dataValues };

      // Mengonversi tanggal lahir
      updatedPegawai.tanggal_lahir = convertDateFormat(
        updatedPegawai.tanggal_lahir
      );

      return updatedPegawai;
    });
  }
}
