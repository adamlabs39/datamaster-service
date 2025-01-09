import LokasiRepository from "../repositories/lokasi-repository.js";
import LokasiValidation from "../validations/lokasi-validation.js";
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
import Result from "../response/result.js";
import { findDuplicateElement, parseExcel } from "../helpers/helper.js"
import { generateErrorResponse, generateSuccessResponse } from "../helpers/generate-message.js"
import { HttpException, HttpStatus } from "../errors/http-exception.js"
import { uuidv7 } from "uuidv7";
import db from "../configurations/database.js";

export default class LokasiService {
  static async createLokasi(data) {
    const validationResult = ZodValidator.validate(
      LokasiValidation.CREATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCode = await LokasiRepository.findLokasiByCode(data.code);
    if (existingCode) {
      throw new ConflictException();
    }

    if (data.code_antrian_poli) {
      const existingCodeAntrianPoli =
        await LokasiRepository.findLokasiByCodeAntrianPoli(
          data.code_antrian_poli
        );

      if (existingCodeAntrianPoli) {
        throw new ConflictException(
          messageSuccessSave,
          "Code Antrian Poli Sudah Ada"
        );
      }
    }

    if (data.part_of) {
      const partOf = await LokasiRepository.findLokasiByUuid(data.part_of);

      if (partOf) {
        data.part_of_name = partOf.name;
      }
    }

    await LokasiRepository.addLokasi({ ...data, satu_sehat_id: null });
    return successResponse(messageSuccessSave);
  }

  static async updateLokasi(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      LokasiValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingLokasi = await LokasiRepository.findLokasiByUuid(uuid);
    if (!existingLokasi) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingLokasi.code) {
        const existingCode = LokasiRepository.findLokasiByCode(data.code);
        if (existingCode) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    if (data.code_antrian_poli) {
      if (data.code_antrian_poli != existingLokasi.code_antrian_poli) {
        const existingCodeAntrianPoli =
          LokasiRepository.findLokasiByCodeAntrianPoli(data.code_antrian_poli);
        if (existingCodeAntrianPoli) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    if (data.part_of) {
      const partOf = await LokasiRepository.findLokasiByUuid(data.part_of);

      if (partOf) {
        data.part_of_name = partOf.name;
      }
    }

    await LokasiRepository.updateLokasi(existingLokasi, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllLokasi(name, page, pageSize, faskesUuid) {
    const result = await LokasiRepository.getAllLokasi(name, page, pageSize, faskesUuid);
    return successResponse(messageSuccessShow, result.lokasiList, {
      page: result.paginationInfo.totalPages,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllLokasiAktif() {
    try {
      const result = await LokasiRepository.getAllLokasiAktif();
      return successResponse(messageSuccessShow, result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async getLokasiById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }
    const result = await LokasiRepository.findLokasiByUuid(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }
    return successResponse(messageSuccessShow, result);
  }

  static async getLokasiNameByUuids(uuids) {
    const result = await LokasiRepository.getAllLokasiByUuids(uuids);
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getLokasiByName(name) {
    const result = await LokasiRepository.getLokasiByName(name);
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async importLokasi(faskesUuid, filePath) {
    const data = await parseExcel(filePath);
    const locationList = new Array();
    data.eachRow((l, index) => {
      if(index == 1) return;
      if(l.values[2] !== undefined){
        locationList.push({
          uuid: uuidv7(),
          faskes_uuid: faskesUuid,
          org_id: l.values[2].toString(),
          code: l.values[3],
          name: l.values[4],
          description: l.values[5],
          phone: l.values[6],
          email: l.values[7],
          url: l.values[8].hyperlink !== undefined ? l.values[8].hyperlink : null,
          location_type: l.values[9],
          status_operasional: l.values[10] == undefined || l.values[10] == null ? null : l.values[10],
          class_name: l.values[11] !== undefined ? l.values[11] : null,
          part_of_name: l.values[12] == null || l.values[12] == undefined ? null : l.values[12],
          status: true,
          is_poli: l.values[13],
          code_antrian_poli: l.values[14] ? l.values[14] :  null
        });
      }
    })
    const duplicatCodeList = findDuplicateElement(locationList.map(l => l.code.toLowerCase()));
    if(duplicatCodeList.length !== 0) {
      throw new HttpException(
        generateErrorResponse("Gagal", "conflic", `kode lokasi ${duplicatCodeList.toString().toLocaleUpperCase()} sudah ada, gunakan kdoe lain`), HttpStatus.BAD_REQUEST
      )
    }
    
    const duplicateAntrianCode = findDuplicateElement(locationList.map(l => l.code_antrian_poli).filter(d => d !== null).map(d => d.toLowerCase()));
    if(duplicateAntrianCode.length !== 0){
      throw new HttpException(
        generateErrorResponse("Gagal", "conflic", `kode antrian ${duplicateAntrianCode.toString().toLocaleUpperCase()} sudah ada, gunakan kdoe lain`), HttpStatus.BAD_REQUEST
      )  
    }
    ZodValidator.validate(LokasiValidation.IMPORT, locationList);
    await db.transaction(async tr => {
      await LokasiRepository.saveAll(locationList, tr)
    });
    return generateSuccessResponse("Berhasil import lokasi");
  }

  // Export all Lokasi
  static async exportLokasi() {
    const result = await LokasiRepository.exportLokasi();
    return successResponse(messageSuccessExport, result);
  }

  // Delete a Lokasi by UUID
  static async deleteLokasi(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }
    const result = await LokasiRepository.findLokasiByUuid(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }
    await LokasiRepository.deleteLokasi(result);
    return successResponse(messageSuccessDelete);
  }
}
