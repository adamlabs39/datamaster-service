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
import NameTarifKomponenValidation from "../validations/name_tarif_komponen-validation.js";
import NameTarifKomponenRepository from "../repositories/name_tarif_komponen-repository.js";
import Result from "../response/result.js";
import { ZodError } from "zod";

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

  static async getAllNameTarifKomponen(name, page, pageSize) {
    const result = await NameTarifKomponenRepository.getAllNameTarifKomponen(
      name,
      parseInt(page) || 1,
      parseInt(pageSize) || 10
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
  static async importNameTarifKomponen(faskesUuid, filePath) {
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
      const status = data[0].data[i][3];

      try {
        const validationResult = ZodValidator.validate(
          NameTarifKomponenValidation.CREATE,
          {
            code: code,
            name: name,
            status: status != undefined ? status : true,
          }
        );

        await NameTarifKomponenRepository.addNameTarifKomponen({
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
