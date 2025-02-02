import FaskesValidation from "../validations/faskes-validation.js";
import FaskesRepository from "../repositories/faskes-repository.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import ConflictException from "../errors/conflict-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import {
  messageErrorConflict,
  messageErrorDataNotFound,
  messageErrorDelete,
  messageErrorEdit,
  messageErrorImport,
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
import { ZodError } from "zod";
import Result from "../response/result.js";
import path from "path";
import { uuidv7 } from "uuidv7";
import { generateErrorResponse, generateSuccessResponse } from "../helpers/generate-message.js"
import { isCodeOrnameAlredyExist, isCodeUnique, isThereDuplicate, parseExcel } from "../helpers/helper.js";
import sequelizeInstance from "@adameds/model-sdk/instance";
import { FaskesModel } from "@adameds/model-sdk/datamaster";
import { HttpException, HttpStatus } from "../errors/http-exception.js";
import { GlobalValidation } from "../validations/global-validation.js";

export default class FaskesService {

  static async createFaskes(data) {
    ZodValidator.validate(FaskesValidation.CREATE, data);
    await sequelizeInstance.transaction(async tr => {
      await FaskesRepository.addFaskes(data, tr);
    })
    return successResponse(messageSuccessSave);
  }

  static async updateFaskes(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit);
    }

    const validationResult = ZodValidator.validate(
      FaskesValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ error: validationResult.errors });
    }

    const existingFaskes = await FaskesRepository.findFaskesById(uuid);
    if (!existingFaskes) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingFaskes.code) {
        const existingCodeFaskes = await FaskesRepository.findFaskesByCode(
          data.code
        );
        if (existingCodeFaskes) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await FaskesRepository.updateFaskes(existingFaskes, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllFaskes(name, page, pageSize) {
    const pages = Number(page) || 1;
    const limit = Number(pageSize) || 10;
    const result = await FaskesRepository.getAllFaskes(name, pages, limit);
    return successResponse(messageSuccessShow, result.faskesList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllFaskesAktif() {
    const result = await FaskesRepository.getAllFaskesAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async fidnByUuid(request) {
    ZodValidator.validate(FaskesValidation.FIND_BY_UUID, request)
    const faskes = await FaskesRepository.findByUuid(request.uuid);
    if(!faskes){
      throw new HttpException(
        generateErrorResponse("Gagal", "notfound", "fakes tidak ditemukan"), HttpStatus.NOT_FOUND
      )
    }
    return generateSuccessResponse(messageSuccessShow, faskes);
  }

  static async exportFaskes() {
    const result = await FaskesRepository.exportFaskes();
    return successResponse(messageSuccessExport, result);
  }

  static async importFaskes(filePath) {
    const data = await parseExcel(filePath);
    const faskesList = [];
    data.eachRow((row, index) => {
      if(index == 1) return;
      faskesList.push({
        uuid: uuidv7(),
        code: row.values[2],
        name: row.values[3],
        organization_ihs_number: row.values[4] !== undefined ? row.values[4].toString() : null,
        client_id: row.values[5],
        client_secret: row.values[6],
        status: true
      })
    })
    ZodValidator.validate(FaskesValidation.IMPORT, faskesList);
    isThereDuplicate(faskesList.map(f => f.code.toLowerCase()), "code");
    await sequelizeInstance.transaction(async tr => {
      await FaskesRepository.saveAll(faskesList, tr);
    })
    return generateSuccessResponse("Berhasil import faskes");
  }

  static async deleteFaskes(uuid) {
   ZodValidator.validate(GlobalValidation.UUID, {uuid});
   const faskes = await FaskesRepository.findByUuid(uuid);
   if(!faskes){
    throw new HttpException(
      generateErrorResponse("Gagal", "notfound", `faskes dengan ${uuid} tidak ditemukan`), HttpStatus.NOT_FOUND
    )
   }
   await sequelizeInstance.transaction(async tr => {
    await FaskesRepository.delete(faskes, FaskesModel, tr);
   });
   return generateSuccessResponse(`Berhasil menghapus faskes ${faskes.name}`);
  }

  static async restoreFaskes(uuid) {
    // const result = await FaskesRepository.restoreFaskes(uuid);
    return "Ongoing...";
  }


  static async findAllFaskesIncludeAddressAndPoli(request){
    const faskesList = await FaskesRepository.findAllFaskesIncludePoliAndAddress(request);
    return {
      message: "Berhasil menampilkan semua faskes",
      payload: faskesList.faskesList,
      properties: faskesList.paginationInfo
    }
  }
}
