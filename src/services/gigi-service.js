import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import successResponse from "../response/result-response.js";
import {
  messageErrorConflict,
  messageErrorDataNotFound,
  messageErrorDelete,
  messageErrorEdit,
  messageErrorIdNotFound,
  messageErrorShow,
  messageErrorUuidNotValid,
  messageSuccessDelete,
  messageSuccessEdit,
  messageSuccessExport,
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import Utils from "../helpers/utils.js";
import NotFoundException from "../errors/notfound-exception.js";
import BadRequestException from "../errors/bad_request-exception.js";
import ConflictException from "../errors/conflict-exception.js";
import GigiRepository from "../repositories/gigi-repository.js";
import GigiValidation from "../validations/gigi-validation.js";

export default class GigiService {
  static async createGigi(data) {
    const validationResult = ZodValidator.validate(GigiValidation.CREATE, data);

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeGigi = await GigiRepository.findGigiByCode(data.code);
    const existingDisplayGigi = await GigiRepository.findGigiByDisplay(
      data.display
    );
    const existingNameGigi = await GigiRepository.findGigiByName(data.name);

    if (existingCodeGigi || existingDisplayGigi || existingNameGigi) {
      throw new ConflictException();
    }

    await GigiRepository.addGigi(data);
    return successResponse(messageSuccessSave);
  }

  static async updateGigi(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(GigiValidation.UPDATE, data);

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingGigi = await GigiRepository.findGigiByUuid(uuid);
    if (!existingGigi) {
      throw new NotFoundException(messageErrorEdit, messageErrorIdNotFound);
    }

    if (data.code) {
      if (data.code != existingGigi.code) {
        const existingCodeGigi = await GigiRepository.findGigiByCode(data.code);
        if (existingCodeGigi) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }
    if (data.display) {
      if (data.display != existingGigi.display) {
        const existingDisplayGigi = await GigiRepository.findGigiByCode(
          data.display
        );
        if (existingDisplayGigi) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }
    if (data.name) {
      if (data.name != existingGigi.name) {
        const existingNameGigi = await GigiRepository.findGigiByName(data.name);
        if (existingNameGigi) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await GigiRepository.updateGigi(existingGigi, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllGigi(page, pageSize) {
    const result = await GigiRepository.getAllGigi(page, pageSize);
    return successResponse(messageSuccessShow, result.gigiList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllGigiAktif() {
    const result = await GigiRepository.getAllGigiAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getGigiByUuid(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }
    const existingGigi = await GigiRepository.findGigiByUuid(uuid);
    if (!existingGigi) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, existingGigi);
  }

  static async getAllGigiAktif() {
    const GigiList = await GigiRepository.getAllGigiAktif();
    return successResponse(messageSuccessShow, GigiList);
  }

  static async searchGigi(query, page, pageSize) {
    const result = await GigiRepository.searchGigi(query, page, pageSize);
    return successResponse(messageSuccessShow, result.gigiList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async exportGigi() {
    const result = await GigiRepository.exportGigi();
    return successResponse(messageSuccessExport, result);
  }

  static async deleteGigi(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingGigi = await GigiRepository.findGigiByUuid(uuid);
    if (!existingGigi) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await GigiRepository.deleteGigi(existingGigi);
    return successResponse(messageSuccessDelete);
  }
}
