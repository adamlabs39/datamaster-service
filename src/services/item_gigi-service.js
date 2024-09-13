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
import ItemGigiValidation from "../validations/item_gigi-validation.js";
import ItemGigiRepository from "../repositories/item_gigi-repository.js";
import KategoriGigiService from "./kategori_gigi-service.js";
import Result from "../response/result.js";

export default class ItemGigiService {
  static async createItemGigi(data) {
    const validationResult = ZodValidator.validate(
      ItemGigiValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeItemGigi = await ItemGigiRepository.findItemGigiByCode(
      data.code
    );
    const existingDisplayItemGigi =
      await ItemGigiRepository.findItemGigiByDisplay(data.display);
    const existingNameItemGigi = await ItemGigiRepository.findItemGigiByName(
      data.name
    );

    if (
      existingCodeItemGigi ||
      existingDisplayItemGigi ||
      existingNameItemGigi
    ) {
      throw new ConflictException();
    }

    await ItemGigiRepository.addItemGigi(data);
    return successResponse(messageSuccessSave);
  }

  static async updateItemGigi(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      ItemGigiValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingItemGigi = await ItemGigiRepository.findItemGigiByUuid(uuid);
    if (!existingItemGigi) {
      throw new NotFoundException(messageErrorEdit, messageErrorIdNotFound);
    }

    if (data.code) {
      if (data.code != existingItemGigi.code) {
        const existingCodeItemGigi =
          await ItemGigiRepository.findItemGigiByCode(data.code);
        if (existingCodeItemGigi) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }
    if (data.display) {
      if (data.display != existingItemGigi.display) {
        const existingDisplayItemGigi =
          await ItemGigiRepository.findItemGigiByCode(data.display);
        if (existingDisplayItemGigi) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }
    if (data.name) {
      if (data.name != existingItemGigi.name) {
        const existingNameItemGigi =
          await ItemGigiRepository.findItemGigiByName(data.name);
        if (existingNameItemGigi) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await ItemGigiRepository.updateItemGigi(existingItemGigi, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllItemGigi(query, page, pageSize) {
    const result = await ItemGigiRepository.getAllItemGigi(
      query,
      page,
      pageSize
    );

    const itemGigiList = await Promise.all(
      result.itemGigiList.map(async (item) => {
        const nameKategoriGigi =
          await KategoriGigiService.getKategoriGigiNameByUuid(
            item.kategori_gigi_uuid
          );
        return {
          ...item.toJSON(),
          kategori_gigi_name: nameKategoriGigi ? nameKategoriGigi : null,
        };
      })
    );

    return Result.responseWithPaginate(
      messageSuccessShow,
      {
        page: result.paginationInfo.currentPage,
        page_size: result.paginationInfo.limit,
        total: result.totalItems,
      },
      itemGigiList
    );
  }

  static async getAllItemGigiAktif() {
    const result = await ItemGigiRepository.getAllItemGigiAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getItemGigiByUuid(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const existingItemGigi = await ItemGigiRepository.findItemGigiByUuid(uuid);
    if (!existingItemGigi) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }
    const existingItemGigiResult =
      Utils.convertSequelizeResultToSnakeCase(existingItemGigi);

    const nameKategoriGigi =
      await KategoriGigiService.getKategoriGigiNameByUuid(
        existingItemGigiResult.kategori_gigi_uuid
      );

    const result = {
      ...existingItemGigiResult,
      kategori_gigi_name: nameKategoriGigi ? nameKategoriGigi : null,
    };

    return Result.responseMessagePayload(messageSuccessShow, result);
  }

  static async getAllItemGigiAktif() {
    const result = await ItemGigiRepository.getAllItemGigiAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async searchItemGigi(query, page, pageSize) {
    const result = await ItemGigiRepository.searchItemGigi(
      query,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.itemGigiList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async exportItemGigi() {
    const result = await ItemGigiRepository.exportItemGigi();
    return successResponse(messageSuccessExport, result);
  }

  static async deleteItemGigi(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingItemGigi = await ItemGigiRepository.findItemGigiByUuid(uuid);
    if (!existingItemGigi) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await ItemGigiRepository.deleteItemGigi(existingItemGigi);
    return successResponse(messageSuccessDelete);
  }
}
