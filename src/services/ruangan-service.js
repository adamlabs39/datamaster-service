import RuanganRepository from "../repositories/ruangan-repository.js";
import RuanganValidation from "../validations/ruangan-validation.js";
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
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import { ZodError } from "zod";
import Result from "../response/result.js";
import KategoriRuanganService from "./kategori_ruangan-service.js";
import { log } from "console";
import { HttpException, HttpStatus } from "../errors/http-exception.js";
import { generateErrorResponse, generateSuccessResponse } from "../helpers/generate-message.js";
import { isThereDuplicate } from "../helpers/helper.js";

export default class RuanganService {



  static async createRuangan(data) {
    const validationResult = ZodValidator.validate(
      RuanganValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeRuangan = await RuanganRepository.findRuanganByCode(
      data.code
    );
    if (existingCodeRuangan) {
      throw new ConflictException();
    }

    await RuanganRepository.addRuangan(data);
    return successResponse(messageSuccessSave);
  }














  static async updateRuangan(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      RuanganValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingRuangan = await RuanganRepository.findRuanganById(uuid);
    if (!existingRuangan) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingRuangan.code) {
        const existingCodeRuangan = await RuanganRepository.findRuanganByCode(
          data.code
        );
        if (existingCodeRuangan) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await RuanganRepository.updateRuangan(existingRuangan, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllRuanganByUuids(uuids) {
    const result = await RuanganRepository.getAllRuanganByUuids(uuids);
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getAllRuangan(
    name,
    kategori_ruangan_uuid,
    kelas_ruangan,
    page,
    pageSize
  ) {
    if (kategori_ruangan_uuid) {
      const checkUUID = Utils.validateUUID(kategori_ruangan_uuid);
      if (!checkUUID) {
        throw new BadRequestException(
          messageErrorShow,
          messageErrorUuidNotValid
        );
      }
    }

    const result = await RuanganRepository.getAllRuangan(
      name,
      kategori_ruangan_uuid,
      kelas_ruangan,
      parseInt(page) || 1,
      parseInt(pageSize) || 10
    );

    const resultRuangan = Utils.convertSequelizeResultToSnakeCase(
      result.ruanganList
    );

    const katRuanganUuids = resultRuangan.map((r) => r.kategori_ruangan_uuid);

    const katRuanganList =
      await KategoriRuanganService.getAllKategoriRuanganByUuids(
        katRuanganUuids
      );

    const data = resultRuangan.map((r) => {
      const katRuanganName = katRuanganList.find(
        (kr) => r.kategori_ruangan_uuid == kr.uuid
      );
      return {
        ...r,
        kategori_ruangan_name: katRuanganName ? katRuanganName.name : "Unknown",
      };
    });

    const paginationInfo = {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    };

    return Result.responseWithPaginate(messageErrorShow, paginationInfo, data);
  }

  static async getAllRuanganAktif() {
    const result = await RuanganRepository.getAllRuanganAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async exportRuangan() {
    const result = await RuanganRepository.exportRuangan();
    return successResponse(messageSuccessExport, result);
  }

  // Import all Ruangan
  static async importRuangan(faskesUuid, filePath) {
    const fileBuffer = await fs.readFile(filePath);
    const data = xlsx.parse(fileBuffer);
    data[0].data.shift();
    let categoryNames = new Array();
    const ruanganList = data[0].data.map(r => {
      categoryNames.push(r[3]);
      console.log(r);
      return {
        faskes_uuid: faskesUuid,
        code: r[1],
        name: r[2],
        no_room: r[4],
        kategori_ruangan: r[3],
        kelas_ruangan: r[5],
        status: true
      }
    });
    isThereDuplicate(ruanganList.map(r => r.code.toLowerCase()), "code");
    ZodValidator.validate(RuanganValidation.IMPORT, ruanganList);
    categoryNames = categoryNames.filter(c => (c !== undefined));
    const categoryRooms = await RuanganRepository.findCategoryRoomByNameIn(faskesUuid, categoryNames);
    const categories = categoryRooms.map(c => c.name);
    categoryNames = categoryNames.filter(c => (c !== undefined));
    let index = 0;
    for(const c of categoryNames) {
      if(!categories.includes(c)){
        throw new HttpException(
          generateErrorResponse("Gagal", "invalid", `ruangan category ${c} tidak ada`), HttpStatus.NOT_FOUND
        )
      }else {
        ruangan[index].kategori_ruangan_uuid = categoryRooms.find(cr => cr.name === c).uuid;
        delete ruangan[index].kategori_ruangan;
        index++;
      }
    }
    await RuanganRepository.saveAll(ruangan);
    return generateSuccessResponse("Berhasil import ruangan");
  }


  static async getRuanganById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const existingRuangan = await RuanganRepository.findRuanganById(uuid);
    if (!existingRuangan) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, existingRuangan);
  }

  static async deleteRuangan(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingRuangan = await RuanganRepository.findRuanganById(uuid);
    if (!existingRuangan) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await RuanganRepository.deleteRuangan(existingRuangan);
    return successResponse(messageSuccessDelete);
  }
}
