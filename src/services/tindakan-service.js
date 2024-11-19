import TindakanRepository from "../repositories/tindakan-repository.js";
import TindakanValidation from "../validations/tindakan-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import ConflictException from "../errors/conflict-exception.js";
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
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import Utils from "../helpers/utils.js";
import SnomedService from "./snomed-service.js";
import ICD9Service from "./icd9-service.js";
import Result from "../response/result.js";
import { ZodError } from "zod";
import { log } from "console";

export default class TindakanService {
  static async createTindakan(data) {
    const validationResult = ZodValidator.validate(
      TindakanValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }
    if (data.snomed_uuid || data.snomed_uuid == "") {
      const checkUUID = Utils.validateUUID(data.snomed_uuid);
      if (!checkUUID) {
        throw new BadRequestException(
          messageErrorSave,
          messageErrorUuidNotValid
        );
      }
    }

    if (data.icd9_uuid || data.icd9_uuid == "") {
      const checkUUID = Utils.validateUUID(data.icd9_uuid);
      if (!checkUUID) {
        throw new BadRequestException(
          messageErrorSave,
          messageErrorUuidNotValid
        );
      }
    }

    const existingCodeTindakan = await TindakanRepository.findTindakanByCode(
      data.code, data.faskes_uuid
    );

    if (existingCodeTindakan) {
      throw new ConflictException();
    }

    await TindakanRepository.addTindakan(data);
    return successResponse(messageSuccessSave);
  }

  static async updateTindakan(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      TindakanValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingTindakan = await TindakanRepository.findTindakanById(uuid);
    if (!existingTindakan) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingTindakan.code) {
        const existingCodeTindakan =
          await TindakanRepository.findTindakanByCode(data.code);
        if (existingCodeTindakan) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await TindakanRepository.updateTindakan(existingTindakan, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllTindakanByUuids(uuids) {
    const result = await TindakanRepository.getAllTindakanByUuids(uuids);
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async exportTindakan() {
    const result = await TindakanRepository.exportTindakan();
    return successResponse(messageSuccessExport, result);
  }

  // Import all Tindakan
  static async importTindakan(faskesUuid, filePath) {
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
      const snomed = data[0].data[i][3];
      const icd9 = data[0].data[i][4];

      try {
        const snomedUuid = await SnomedService.getSnomedByName(snomed);
        const icd9Uuid = await ICD9Service.getICD9ByName(icd9);
        const validationResult = ZodValidator.validate(
          TindakanValidation.CREATE,
          {
            code: code,
            name: name,
            snomed_uuid: snomedUuid ? snomedUuid.uuid : null,
            icd9_uuid: icd9Uuid ? icd9Uuid.uuid : null,
            status: true,
          }
        );

        await TindakanRepository.addTindakan({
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

  static async getAllTindakan(name, page = 1, pageSize = 10) {
    const result = await TindakanRepository.getAllTindakan(
      name,
      parseInt(page),
      parseInt(pageSize)
    );

    const listTindakan = Utils.convertSequelizeResultToSnakeCase(
      result.tindakanList
    );

    const snomedUuids = new Set(listTindakan.map((t) => t.snomed_uuid));
    const icd9Uuids = new Set(listTindakan.map((t) => t.icd_9_uuid));

    const [listSnomed, listIcd9] = await Promise.all([
      SnomedService.getAllSnomedByUuids([...snomedUuids]),
      ICD9Service.getAllICD9ByUuids([...icd9Uuids]),
    ]);

    const snomedMap = new Map(listSnomed.map((s) => [s.uuid, s]));
    const icd9Map = new Map(listIcd9.map((i) => [i.uuid, i]));

    const data = listTindakan.map((t) => ({
      id: t.id,
      uuid: t.uuid,
      faskes_uuid: t.faskes_uuid,
      code: t.code,
      name: t.name,
      status: t.status,
      snomed_detail: snomedMap.get(t.snomed_uuid) ?? null,
      icd9_detail: icd9Map.get(t.icd_9_uuid) ?? null,
      created_at: t.created_at,
      updated_at: t.updated_at,
      deleted_at: t.deleted_at,
    }));

    const paginationInfo = {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    };

    return Result.responseWithPaginate(
      messageSuccessShow,
      paginationInfo,
      data
    );
  }

  static async getAllTindakanAktif() {
    const result = await TindakanRepository.getAllTindakanAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getTindakanById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const existingTindakan = await TindakanRepository.findTindakanById(uuid);
    if (!existingTindakan) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, existingTindakan);
  }

  static async deleteTindakan(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingTindakan = await TindakanRepository.findTindakanById(uuid);
    if (!existingTindakan) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await TindakanRepository.deleteTindakan(existingTindakan);
    return successResponse(messageSuccessDelete);
  }
}
