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
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import Utils from "../helpers/utils.js";
import { ZodError } from "zod";
import Result from "../response/result.js";
import SnomedValidation from "../validations/snomed-validation.js";
import SnomedRepository from "../repositories/snomed-repository.js";
import { uuidv7 } from "uuidv7";
import { generateSuccessResponse } from "../helpers/generate-message.js"
import { isThereDuplicate } from "../helpers/helper.js";

export default class SnomedService {
  static async createSnomed(data) {
    const validationResult = ZodValidator.validate(
      SnomedValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeSnomed = await SnomedRepository.findSnomedByCode(
      data.code
    );

    if (existingCodeSnomed) {
      throw new ConflictException();
    }

    await SnomedRepository.addSnomed(data);
    return successResponse(messageSuccessSave);
  }

  static async updateSnomed(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      SnomedValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingSnomed = await SnomedRepository.findSnomedById(uuid);
    if (!existingSnomed) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingSnomed.code) {
        const existingCodeSnomed = await SnomedRepository.findSnomedByCode(
          data.code
        );
        if (existingCodeSnomed) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }
    await SnomedRepository.updateSnomed(existingSnomed, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllSnomed(name, page, pageSize) {
    const result = await SnomedRepository.getAllSnomed(name, page, pageSize);
    return successResponse(messageSuccessShow, result.snomedList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllSnomedByUuids(uuids) {
    const result = await SnomedRepository.getAllSnomedByUuids(uuids);
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getSnomedByName(name) {
    const result = await SnomedRepository.getSnomedByName(name);
    if (!result) {
      return;
    }
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async exportSnomed() {
    const result = await SnomedRepository.exportSnomed();
    return successResponse(messageSuccessExport, result);
  }

  static async importSnomed(filePath) {
    const fileBuffer = await fs.readFile(filePath);
    const data = xlsx.parse(fileBuffer);
    data[0].data.shift();
    const snomedList = data[0].data.map(snomed => {
      return {
        uuid: uuidv7(),
        code: snomed[1],
        name: snomed[2], 
        status: true
      }
    });
    isThereDuplicate(snomedList.map(s => s.code.toLowerCase()), "code");
    ZodValidator.validate(SnomedValidation.IMPORT, snomedList);
    await SnomedRepository.saveAll(snomedList);
    return generateSuccessResponse("Berhasil import snomed");
  }

  static async getAllSnomedAktif() {
    const result = await SnomedRepository.getAllSnomedAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getSnomedById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const existingSnomed = await SnomedRepository.findSnomedById(uuid);
    if (!existingSnomed) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }
    return successResponse(messageSuccessShow, existingSnomed);
  }

  static async searchSnomed(query, page, pageSize) {
    const result = await SnomedRepository.searchSnomed(query, page, pageSize);

    return successResponse(messageSuccessShow, result.SnomedList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async deleteSnomed(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorDelete);
    }

    const existingSnomed = await SnomedRepository.findSnomedById(uuid);
    if (!existingSnomed) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await SnomedRepository.deleteSnomed(existingSnomed);
    return successResponse(messageSuccessDelete);
  }
}
