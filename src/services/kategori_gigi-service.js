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
import KategoriGigiValidation from "../validations/kategori_gigi-validation.js";
import KategoriGigiRepository from "../repositories/kategori_gigi-repository.js";

export default class KategoriGigiService {
  static async createKategoriGigi(data) {
    const validationResult = ZodValidator.validate(
      KategoriGigiValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeKategoriGigi =
      await KategoriGigiRepository.findKategoriGigiByCode(data.code);
    const existingDisplayKategoriGigi =
      await KategoriGigiRepository.findKategoriGigiByDisplay(data.display);
    const existingNameKategoriGigi =
      await KategoriGigiRepository.findKategoriGigiByName(data.name);

    if (
      existingCodeKategoriGigi ||
      existingDisplayKategoriGigi ||
      existingNameKategoriGigi
    ) {
      throw new ConflictException();
    }

    await KategoriGigiRepository.addKategoriGigi(data);
    return successResponse(messageSuccessSave);
  }

  static async updateKategoriGigi(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      KategoriGigiValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingKategoriGigi =
      await KategoriGigiRepository.findKategoriGigiByUuid(uuid);
    if (!existingKategoriGigi) {
      throw new NotFoundException(messageErrorEdit, messageErrorIdNotFound);
    }

    if (data.code) {
      if (data.code != existingKategoriGigi.code) {
        const existingCodeKategoriGigi =
          await KategoriGigiRepository.findKategoriGigiByCode(data.code);
        if (existingCodeKategoriGigi) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }
    if (data.display) {
      if (data.display != existingKategoriGigi.display) {
        const existingDisplayKategoriGigi =
          await KategoriGigiRepository.findKategoriGigiByCode(data.display);
        if (existingDisplayKategoriGigi) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }
    if (data.name) {
      if (data.name != existingKategoriGigi.name) {
        const existingNameKategoriGigi =
          await KategoriGigiRepository.findKategoriGigiByName(data.name);
        if (existingNameKategoriGigi) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await KategoriGigiRepository.updateKategoriGigi(existingKategoriGigi, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllKategoriGigi(page, pageSize) {
    const result = await KategoriGigiRepository.getAllKategoriGigi(
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.kategoriGigiList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllKategoriGigiAktif() {
    const result = await KategoriGigiRepository.getAllKategoriGigiAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getKategoriGigiByUuid(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }
    const existingKategoriGigi =
      await KategoriGigiRepository.findKategoriGigiByUuid(uuid);
    if (!existingKategoriGigi) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, existingKategoriGigi);
  }

  static async getKategoriGigiNameByUuid(uuid) {
    const existingKategoriGigi =
      await KategoriGigiRepository.findKategoriGigiNameByUuid(uuid);

    return Utils.convertSequelizeResultToSnakeCase(existingKategoriGigi).name;
  }

  static async getAllKategoriGigiAktif() {
    const result = await KategoriGigiRepository.getAllKategoriGigiAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async searchKategoriGigi(query, page, pageSize) {
    const result = await KategoriGigiRepository.searchKategoriGigi(
      query,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.kategoriGigiList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async exportKategoriGigi() {
    const result = await KategoriGigiRepository.exportKategoriGigi();
    return successResponse(messageSuccessExport, result);
  }

  static async deleteKategoriGigi(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingKategoriGigi =
      await KategoriGigiRepository.findKategoriGigiByUuid(uuid);
    if (!existingKategoriGigi) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await KategoriGigiRepository.deleteKategoriGigi(existingKategoriGigi);
    return successResponse(messageSuccessDelete);
  }
}
