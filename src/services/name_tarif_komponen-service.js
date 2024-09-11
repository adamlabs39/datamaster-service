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
  messageErrorShow,
  messageErrorUuidNotValid,
  messageSuccessDelete,
  messageSuccessEdit,
  messageSuccessExport,
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import ConflictException from "../errors/conflict-exception.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import NameTarifKomponenValidation from "../validations/name_tarif_komponen-validation.js";
import NameTarifKomponenRepository from "../repositories/name_tarif_komponen-repository.js";

export default class NameTarifKomponenService {
  static async createNameTarifKomponen(data) {
    const validationResult = ZodValidator.validate(
      NameTarifKomponenValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeNameTarifKomponen =
      await NameTarifKomponenRepository.findNameTarifKomponenByCode(data.code);
    if (existingCodeNameTarifKomponen) {
      throw new ConflictException();
    }

    await NameTarifKomponenRepository.addNameTarifKomponen(data);
    return successResponse(messageSuccessSave);
  }

  static async updateNameTarifKomponen(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      NameTarifKomponenValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingNameTarifKomponen =
      await NameTarifKomponenRepository.findNameTarifKomponenById(uuid);
    if (!existingNameTarifKomponen) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingNameTarifKomponen.code) {
        const existingCodeNameTarifKomponen =
          await NameTarifKomponenRepository.findNameTarifKomponenByCode(
            data.code
          );
        if (existingCodeNameTarifKomponen) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await NameTarifKomponenRepository.updateNameTarifKomponen(
      existingNameTarifKomponen,
      data
    );
    return successResponse(messageSuccessEdit);
  }

  static async getAllNameTarifKomponen(page, pageSize) {
    const result = await NameTarifKomponenRepository.getAllNameTarifKomponen(
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.nameTarifKomponenList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getNameTarifKomponenById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const nameTarifKomponen =
      await NameTarifKomponenRepository.findNameTarifKomponenById(uuid);
    if (!nameTarifKomponen) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, nameTarifKomponen);
  }

  static async getAllNameTarifKomponenAktif() {
    const result =
      await NameTarifKomponenRepository.getAllNameTarifKomponenAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getAllTarifKomponenByUuids(uuids) {
    const result = await NameTarifKomponenRepository.getAllTarifKomponenByUuids(
      uuids
    );
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async exportNameTarifKomponen() {
    const result = await NameTarifKomponenRepository.exportNameTarifKomponen();
    return successResponse(messageSuccessExport, result);
  }

  static async importNameTarifKomponen(filePath) {
    return successResponse("Ongoing...");
  }

  static async searchNameTarifKomponen(query, page, pageSize) {
    const result = await NameTarifKomponenRepository.searchNameTarifKomponen(
      query,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.nameTarifKomponenList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async deleteNameTarifKomponen(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }
    const existingNameTarifKomponen =
      await NameTarifKomponenRepository.findNameTarifKomponenById(uuid);
    if (!existingNameTarifKomponen) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await NameTarifKomponenRepository.deleteNameTarifKomponen(
      existingNameTarifKomponen
    );
    return successResponse(messageSuccessDelete);
  }
}
