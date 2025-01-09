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
import { log } from "console";
import { isThereDuplicate, parseExcel } from "../helpers/helper.js"
import { uuidv7 } from "uuidv7";
import { generateErrorResponse, generateSuccessResponse } from "../helpers/generate-message.js";
import { HttpException, HttpStatus } from "../errors/http-exception.js";

export default class NameTarifKomponenService {
  static async createNameTarifKomponen(data, author) {
    ZodValidator.validate(NameTarifKomponenValidation.CREATE, data);
    const komponenTarif = await NameTarifKomponenRepository.findNameTarifKomponenByCode(data.code, author.faskesUuid);
    console.log(komponenTarif)
    if(komponenTarif){
      throw new HttpException(
        generateErrorResponse("Gagal", "confilic", `komponen tarif dengan kode ${komponenTarif.toJSON().code} sudah ada, gunakan code lain`), HttpStatus.BAD_REQUEST
      );
    }
    const isNameExist = await NameTarifKomponenRepository.findByNameIlike(data.name, author.faskesUuid);
    if(isNameExist){
      throw new HttpException(
        generateErrorResponse("Gagal", "conflic", `komponen tarif dengan nama ${isNameExist.name} sudah ada, gunakan nama lain`), HttpStatus.BAD_REQUEST
      )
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

  static async getAllNameTarifKomponen(name, page, pageSize, faskesUuid) {
    const result = await NameTarifKomponenRepository.getAllNameTarifKomponen(
      name,
      parseInt(page) || 1,
      parseInt(pageSize) || 10, faskesUuid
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
    const data = await parseExcel(filePath);
    const tarifKomponenList = new Array();
    data.eachRow((row, index) => {
      if(index == 1) return;
      tarifKomponenList.push({
        uuid: uuidv7(),
        faskes_uuid: faskesUuid,
        code: row.values[2],
        name: row.values[3],
        status: true,
      })
    });
    ZodValidator.validate(NameTarifKomponenValidation.IMPORT, tarifKomponenList);
    await NameTarifKomponenRepository.saveAll(tarifKomponenList);
    return generateSuccessResponse("Berhasil import komponen tarif");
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
