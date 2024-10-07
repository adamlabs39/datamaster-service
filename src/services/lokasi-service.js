import LokasiRepository from "../repositories/lokasi-repository.js";
import LokasiValidation from "../validations/lokasi-validation.js";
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

export default class LokasiService {
  static async createLokasi(data) {
    const validationResult = ZodValidator.validate(
      LokasiValidation.CREATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCode = await LokasiRepository.findLokasiByCode(data.code);
    if (existingCode) {
      throw new ConflictException();
    }

    if (data.code_antrian_poli) {
      const existingCodeAntrianPoli =
        await LokasiRepository.findLokasiByCodeAntrianPoli(
          data.code_antrian_poli
        );

      if (existingCodeAntrianPoli) {
        throw new ConflictException(
          messageSuccessSave,
          "Code Antrian Poli Sudah Ada"
        );
      }
    }

    if (data.part_of) {
      const partOf = await LokasiRepository.findLokasiByUuid(data.part_of);

      if (partOf) {
        data.part_of_name = partOf.name;
      }
    }

    await LokasiRepository.addLokasi({ ...data, satu_sehat_id: null });
    return successResponse(messageSuccessSave);
  }

  static async updateLokasi(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      LokasiValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingLokasi = await LokasiRepository.findLokasiByUuid(uuid);
    if (!existingLokasi) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingLokasi.code) {
        const existingCode = LokasiRepository.findLokasiByCode(data.code);
        if (existingCode) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    if (data.code_antrian_poli) {
      if (data.code_antrian_poli != existingLokasi.code_antrian_poli) {
        const existingCodeAntrianPoli =
          LokasiRepository.findLokasiByCodeAntrianPoli(data.code_antrian_poli);
        if (existingCodeAntrianPoli) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    if (data.part_of) {
      const partOf = await LokasiRepository.findLokasiByUuid(data.part_of);

      if (partOf) {
        data.part_of_name = partOf.name;
      }
    }

    await LokasiRepository.updateLokasi(existingLokasi, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllLokasi(name, page, pageSize) {
    const result = await LokasiRepository.getAllLokasi(name, page, pageSize);
    return successResponse(messageSuccessShow, result.lokasiList, {
      page: result.paginationInfo.totalPages,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllLokasiAktif() {
    try {
      const result = await LokasiRepository.getAllLokasiAktif();
      return successResponse(messageSuccessShow, result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async getLokasiById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }
    const result = await LokasiRepository.findLokasiByUuid(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }
    return successResponse(messageSuccessShow, result);
  }

  static async getLokasiNameByUuids(uuids) {
    const result = await LokasiRepository.getAllLokasiByUuids(uuids);
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getLokasiByName(name) {
    const result = await LokasiRepository.getLokasiByName(name);
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async importLokasi(faskesUuid, filePath) {
    let mError = [];
    let total_import = 0;
    let success = 0;
    let failed = 0;

    const fileBuffer = await fs.readFile(filePath);

    const data = xlsx.parse(fileBuffer);
    total_import = data[0].data.length - 1;

    for (let i = 1; i < data[0].data.length; i++) {
      const [
        no,
        code,
        name,
        description,
        telepon,
        email,
        url,
        tipe,
        statusOperasional,
        kelas,
        partOfName,
      ] = data[0].data[i];

      try {
        let part_of = null;
        if (partOfName) {
          const partOfLokasi = await LokasiRepository.findLokasiByName(
            partOfName
          );
          if (partOfLokasi) {
            part_of = partOfLokasi.uuid;
          }
        }

        const classMapping = {
          "kelas 1": "1",
          "Kelas 2": "2",
          "Kelas 3": "3",
          "Kelas VIP": "vip",
          "Kelas VVIP": "vvip",
          "Kelas Reguler": "reguler",
          "Kelas Eksekutif": "eksekutif",
        };

        const validationResult = ZodValidator.validate(
          LokasiValidation.CREATE,
          {
            code,
            name,
            description,
            phone: telepon,
            email,
            url,
            location_type: tipe,
            status_operasional: statusOperasional ?? null,
            class_code: classMapping[kelas],
            class_name: kelas,
            part_of,
            is_poli: false,
            status: true,
          }
        );

        await LokasiRepository.addLokasi({
          faskes_uuid: faskesUuid,
          part_of_name: partOfName ?? null,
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

  // Export all Lokasi
  static async exportLokasi() {
    const result = await LokasiRepository.exportLokasi();
    return successResponse(messageSuccessExport, result);
  }

  // Delete a Lokasi by UUID
  static async deleteLokasi(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }
    const result = await LokasiRepository.findLokasiByUuid(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }
    await LokasiRepository.deleteLokasi(result);
    return successResponse(messageSuccessDelete);
  }
}
