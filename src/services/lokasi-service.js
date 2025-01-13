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
import { findDuplicateElement, isCodeOrnameAlredyExist, parseExcel } from "../helpers/helper.js"
import { generateErrorResponse, generateSuccessResponse } from "../helpers/generate-message.js"
import { HttpException, HttpStatus } from "../errors/http-exception.js"
import { uuidv7 } from "uuidv7";
import db from "../configurations/database.js";
import { LokasiModel, PartOfLokasi } from "@adameds/model-sdk/datamaster";
import sequelizeInstance from "@adameds/model-sdk/instance";
import { PartOfLocationRepository } from "../repositories/part-of-location-repository.js";

export default class LokasiService {
  static async createLokasi(data) {
    if(data.type?.toLowerCase() == "site"){
      ZodValidator.validate(LokasiValidation.CREATE_MASTER_LOCATION, data);
      await isCodeOrnameAlredyExist(data, LokasiModel);
      await sequelizeInstance.transaction(async tr => {
        await LokasiRepository.save(data, tr);
      });
      return generateSuccessResponse(`Berhasil menambahkan master lokasi ${data.name}`);
    }

    else if(data?.part_of){
      ZodValidator.validate(LokasiValidation.CREATE_PART_OF_LOCATION, data);
      const partOfLokasi = await LokasiRepository.findByName(data.part_of, data.faskes_uuid);
      if(!partOfLokasi) {
        throw new HttpException(
          generateErrorResponse("Gagal", "notfound", `lokasi ${data.part_of} tidak ada dalam sistem`), HttpStatus.NOT_FOUND
        )
      }
      data.part_of = partOfLokasi.uuid;
      await sequelizeInstance.transaction(async tr => {
        await PartOfLocationRepository.save(data, tr);
      })
      return generateSuccessResponse(`Berhasil menambahkan lokasi ${data.name}`);
    }
    else {
      await isCodeOrnameAlredyExist(data, LokasiModel);
      if(data.is_poli == true){
        ZodValidator.validate(LokasiValidation.CREATE_WITH_IS_POLI_FALSE, data);
        await sequelizeInstance.transaction(async tr => {
          await LokasiRepository.save(data, tr);
        });
        return generateSuccessResponse(`Berhasil menambahkan lokasi ${data.name}`);
      }
      else {
        ZodValidator.validate(LokasiValidation.CREATE_WITH_IS_POLI_FALSE, data);
        await sequelizeInstance.transaction(async tr => {
          await LokasiRepository.save(data, tr);
        });
        return generateSuccessResponse(`Berhasil menambahkan lokasi ${data.name}`);
      }
    }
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
    let locationList = [];
    data.eachRow((l, index) => {
      if(index == 1) return;
      if(l.values[2] !== undefined){
        locationList.push({
          uuid: uuidv7(),
          faskes_uuid: faskesUuid,
          organization_ihs_number: l.values[2].toString(),
          code: l.values[3],
          name: l.values[4],
          description: l.values[5],
          phone: l.values[6],
          email: l.values[7],
          url: l.values[8].hyperlink !== undefined ? l.values[8].hyperlink : null,
          location_type: l.values[9],
          status_operasional: l.values[10] == undefined || l.values[10] == null ? null : l.values[10],
          class_name: l.values[11] !== undefined ? l.values[11] : null,
          part_of_name: l.values[12] || null,
          status: true,
          is_poli: l.values[13],
          code_antrian_poli: l.values[14] ? l.values[14] :  null
        });
      }
    });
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
      );
    }
    
    
    
    let lokasiList = locationList.filter(l => l.part_of_name === null);
    let partOfLocationList = locationList.filter(l => l.part_of_name !== null);
    const partOfPli = partOfLocationList.map(p => {
      const result =  lokasiList.map(l => {
        if(l.name === p.part_of_name) {
          return {
            uuid: p.uuid,
            faskes_uuid: l.faskes_uuid,
            name: p.name,
            code: p.code,
            part_of: l.uuid
          }
        }
        else {
          const result = partOfLocationList.find(pl => p.name === pl.part_of_name);
          if(result){
            result.part_of = p.uuid;
            delete result.part_of_name;
            return {
              uuid: p.uuid,
              faskes_uuid: result.faskes_uuid,
              name: result.name,
              code: result.code,
              part_of: result.uuid
            };
          }
        }
      }).filter(l => l !== undefined || l !== null)[0];
      return result;
    }).filter(p => p !== undefined || p !== null);
    ZodValidator.validate(LokasiValidation.IMPORT, lokasiList.filter(l => l !== null));
    await db.transaction(async tr => {
      await LokasiRepository.saveAll(lokasiList, tr);
      await PartOfLocationRepository.saveAll(partOfPli.filter(d => d !== null).filter(d => d !== undefined), tr);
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
