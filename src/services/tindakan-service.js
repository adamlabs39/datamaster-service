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
  messageErrorShow,
  messageErrorUuidNotValid,
  messageSuccessDelete,
  messageSuccessEdit,
  messageSuccessExport,
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import Utils from "../helpers/utils.js";
import SnomedService from "./snomed-service.js";
import ICD9Service from "./icd9-service.js";
import Result from "../response/result.js";

export default class TindakanService {
  static async createTindakan(data) {
    const validationResult = ZodValidator.validate(
      TindakanValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeTindakan = await TindakanRepository.findTindakanByCode(
      data.code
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
  static async importTindakan() {
    return "Ongoing...";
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
