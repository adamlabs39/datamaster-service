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
import { findDuplicateElement, isCodeOrnameAlredyExist, parseExcel } from "../helpers/helper.js";
import { generateErrorResponse, generateSuccessResponse } from "../helpers/generate-message.js";
import { HttpException, HttpStatus } from "../errors/http-exception.js";
import { uuidv7 } from "uuidv7";
import sequelizeInstance from "@adameds/model-sdk/instance";
import { LokasiModel, PartOfLocationModel } from "@adameds/model-sdk/datamaster";
import { PartOfLocationRepository } from "../repositories/part-of-location-repository.js";
import FaskesRepository from "../repositories/faskes-repository.js";

export default class LokasiService {


  static async findAllPartOf(request){
    const {data, properties} = await PartOfLocationRepository.findAll(request);
    return {
      message: "Berhasil menampilkan semua part of lokasi",
      payload: data ?? [],
      properties: properties
    }
  }


  static async createLokasi(data) {
    const faskes = await FaskesRepository.findFaskesById(data.faskes_uuid);
    data.organization_ihs_number = faskes.toJSON().organization_ihs_number;
    if (data?.location_type === "Site") {
      ZodValidator.validate(LokasiValidation.CREATE_MASTER_LOCATION, data);
      await isCodeOrnameAlredyExist(data, LokasiModel);
      const isExist = await LokasiRepository.findByFaskesUuid(data.faskes_uuid);
      if (isExist) {
        throw new HttpException(generateErrorResponse("Gagal", "conflic", `lokasi dengan tipe site hanya bisa dubuat untuk 1 faskes saja`), HttpStatus.CONFLIC);
      }
      await sequelizeInstance.transaction(async (tr) => {
        await LokasiRepository.save(data, tr);
      });
      return generateSuccessResponse(`Berhasil menambahkan master lokasi ${data.name}`);
    } else {
      if (data?.part_of) {
        ZodValidator.validate(LokasiValidation.CREATE_PART_OF_LOCATION, data);
        data.type = data.location_type;
        await isCodeOrnameAlredyExist(data, PartOfLocationModel);
        const partOfLokasi = await LokasiRepository.findByName(data.part_of, data.faskes_uuid);
        if (!partOfLokasi) {
          throw new HttpException(generateErrorResponse("Gagal", "notfound", `lokasi ${data.part_of} tidak ada dalam sistem`), HttpStatus.NOT_FOUND);
        }
        data.part_of = partOfLokasi.uuid;
        await sequelizeInstance.transaction(async (tr) => {
          await PartOfLocationRepository.save(data, tr);
        });
        return generateSuccessResponse(`Berhasil menambahkan lokasi ${data.name}`);
      }
      else {
        throw new HttpException(generateErrorResponse("Gagal", "badrequest", `part of lokasi tidak boleh kosong`), HttpStatus.BAD_REQUEST);
      }
    }
  }

  static async updateLokasi(update_request) {
    ZodValidator.validate(LokasiValidation.UPDATE, update_request);
    let partOfLokasi;
    if (update_request?.part_of) {
      partOfLokasi = await LokasiRepository.findByName(update_request.name, update_request.faskes_uuid);
      if (!partOfLokasi) {
        partOfLokasi = await PartOfLocationRepository.findByname(update_request.name, faskes_uuid);
        if (!partOfLokasi) {
          throw new HttpException(generateErrorResponse("Gagal", "notfound", `part of lokasi ${update_request.part_of} tidak ada dalam sistem`), HttpStatus.BAD_REQUEST);
        }
        update_request.part_of = partOfLokasi.uuid;
        await sequelizeInstance.transaction(async (tr) => {
          const afectedRow = await PartOfLocationRepository.update(update_request, tr);
          if (afectedRow !== 1) {
            throw new HttpException(generateErrorResponse("Gagal", "error", `gagal update part of lokasi ${update_request.name}`), HttpStatus.INTERNAL_SERVER_ERROR);
          }
          return generateSuccessResponse(`Berhasil update part of lokasi ${update_request.name}`);
        });
      }
    }
    await sequelizeInstance.transaction(async (tr) => {
      const afectedRow = await LokasiRepository.update(update_request, tr);
      if (afectedRow !== 1) {
        throw HttpException(generateErrorResponse("Gagal", "server error", `gagal update lokasi ${update_request.name}`));
      }
    });
    return generateSuccessResponse(`Berhasil update loksi ${update_request.name}`);
  }

  static async getAllLokasi(request) {
    const { data, properties } = await LokasiRepository.getAllLokasi(request);
    return {
      message: "Berhasil menampilkan semua lokasi",
      payload: data ?? [],
      properties: properties,
    };
  }

  static async getAllLokasiAktif(request) {
    const { data, properties } = await LokasiRepository.getAllLokasiAktif(request);
    return {
      message: "Berhasil menampilkan semua lokasi",
      payload: data ?? [],
      properties: properties,
    };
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
      if (index == 1) return;
      if (l.values[2] !== undefined) {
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
          type: l.values[9],
          status_operasional: l.values[10] == undefined || l.values[10] == null ? null : l.values[10],
          class_name: l.values[11] !== undefined ? l.values[11] : null,
          part_of_name: l.values[12] || null,
          status: true,
          is_poli: l.values[13],
          code_antrian_poli: l.values[14] ? l.values[14] : null,
        });
      }
    });
    const duplicatCodeList = findDuplicateElement(locationList.map((l) => l.code.toLowerCase()));
    if (duplicatCodeList.length !== 0) {
      throw new HttpException(generateErrorResponse("Gagal", "conflic", `kode lokasi ${duplicatCodeList.toString().toLocaleUpperCase()} sudah ada, gunakan kdoe lain`), HttpStatus.BAD_REQUEST);
    }

    const duplicateAntrianCode = findDuplicateElement(
      locationList
        .map((l) => l.code_antrian_poli)
        .filter((d) => d !== null)
        .map((d) => d.toLowerCase())
    );
    if (duplicateAntrianCode.length !== 0) {
      throw new HttpException(generateErrorResponse("Gagal", "conflic", `kode antrian ${duplicateAntrianCode.toString().toLocaleUpperCase()} sudah ada, gunakan kdoe lain`), HttpStatus.BAD_REQUEST);
    }

    let lokasiList = locationList.filter((l) => l.part_of_name === null);
    let partOfLocationList = locationList.filter((l) => l.part_of_name !== null);
    const partOfPli = partOfLocationList
      .map((p) => {
        const result = lokasiList
          .map((l) => {
            if (l.name === p.part_of_name) {
              return {
                uuid: p.uuid,
                faskes_uuid: l.faskes_uuid,
                name: p.name,
                type: p.type,
                code: p.code,
                part_of: l.uuid,
              };
            } else {
              const result = partOfLocationList.find((pl) => p.name === pl.part_of_name);
              if (result) {
                result.part_of = p.uuid;
                delete result.part_of_name;
                return {
                  uuid: p.uuid,
                  faskes_uuid: result.faskes_uuid,
                  name: result.name,
                  type: result.type,
                  code: result.code,
                  part_of: result.uuid,
                };
              }
            }
          })
          .filter((l) => l !== undefined || l !== null)[0];
        return result;
      })
      .filter((p) => p !== undefined || p !== null);
    ZodValidator.validate(
      LokasiValidation.IMPORT,
      lokasiList.filter((l) => l !== null)
    );
    await sequelizeInstance.transaction(async (tr) => {
      await LokasiRepository.saveAll(lokasiList, tr);
      await PartOfLocationRepository.saveAll(
        partOfPli.filter((d) => d !== null).filter((d) => d !== undefined), tr);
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
      throw new BadRequestException(messageErrorDelete, messageErrorUuidNotValid);
    }
    const result = await LokasiRepository.findLokasiByUuid(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }
    await LokasiRepository.deleteLokasi(result);
    return successResponse(messageSuccessDelete);
  }
}
