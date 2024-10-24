import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import successResponse from "../response/result-response.js";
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
import xlsx from "node-xlsx";
import fs from "fs/promises";
import Utils from "../helpers/utils.js";
import NotFoundException from "../errors/notfound-exception.js";
import BadRequestException from "../errors/bad_request-exception.js";
import ConflictException from "../errors/conflict-exception.js";
import ItemGigiValidation from "../validations/item_gigi-validation.js";
import ItemGigiRepository from "../repositories/item_gigi-repository.js";
import KategoriGigiService from "./kategori_gigi-service.js";
import Result from "../response/result.js";
import { ZodError } from "zod";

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
    // const existingDisplayItemGigi =
    //   await ItemGigiRepository.findItemGigiByDisplay(data.display);
    // const existingNameItemGigi = await ItemGigiRepository.findItemGigiByName(
    //   data.name
    // );

    if (
      existingCodeItemGigi
      // ||
      // existingDisplayItemGigi ||
      // existingNameItemGigi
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
    // if (data.display) {
    //   if (data.display != existingItemGigi.display) {
    //     const existingDisplayItemGigi =
    //       await ItemGigiRepository.findItemGigiByCode(data.display);
    //     if (existingDisplayItemGigi) {
    //       throw new ConflictException(messageErrorEdit, messageErrorConflict);
    //     }
    //   }
    // }
    // if (data.name) {
    //   if (data.name != existingItemGigi.name) {
    //     const existingNameItemGigi =
    //       await ItemGigiRepository.findItemGigiByName(data.name);
    //     if (existingNameItemGigi) {
    //       throw new ConflictException(messageErrorEdit, messageErrorConflict);
    //     }
    //   }
    // }

    await ItemGigiRepository.updateItemGigi(existingItemGigi, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllItemGigi(name, page, pageSize) {
    const result = await ItemGigiRepository.getAllItemGigi(
      name,
      parseInt(page) || 1,
      parseInt(pageSize) || 10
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

  static async exportItemGigi() {
    const result = await ItemGigiRepository.exportItemGigi();
    return successResponse(messageSuccessExport, result);
  }

  static async importItemGigi(faskesUuid, filePath) {
    let mError = [];
    let total_import = 0;
    let success = 0;
    let failed = 0;

    const fileBuffer = await fs.readFile(filePath);

    const data = xlsx.parse(fileBuffer);
    total_import = data[0].data.length - 1;

    for (let i = 1; i < data[0].data.length; i++) {
      const no = data[0].data[i][0];
      const kategori_gigi = data[0].data[i][1];
      const reference = data[0].data[i][2];
      const code = data[0].data[i][3];
      const display = data[0].data[i][4];
      const name = data[0].data[i][5];
      const catatan = data[0].data[i][6];

      try {
        const kategori_gigi_uuid =
          await KategoriGigiService.getKategoriGigiUuidByName(kategori_gigi);

        const data = {
          kategori_gigi_uuid: kategori_gigi_uuid,
          system: reference,
          code: code,
          display: display,
          name: name,
          catatan: catatan,
          status: true,
        };

        const validationResult = ZodValidator.validate(
          ItemGigiValidation.CREATE,
          data
        );

        await ItemGigiRepository.addItemGigi({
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
              message: messageErrorSave,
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
