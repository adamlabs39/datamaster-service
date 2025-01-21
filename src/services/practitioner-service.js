import PractitionerValidation from "../validations/practitioner-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import successResponse from "../response/result-response.js";
import PractitionerRepository from "../repositories/practitioner-repository.js";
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
import NotFoundException from "../errors/notfound-exception.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import Result from "../response/result.js";
import { ZodError } from "zod";
import PractitionerPoliService from "./practitioner_poli-service.js";
import db from "../configurations/database.js";
import PegawaiService from "./pegawai-service.js";
import LokasiService from "./lokasi-service.js";
import { log } from "console";
import { uuidv7 } from "uuidv7";
import { HttpException, HttpStatus } from "../errors/http-exception.js";
import { generateErrorResponse, generateSuccessResponse } from "../helpers/generate-message.js";
import sequelizeInstance from "@adameds/model-sdk/instance";
import PractitionerPoliRepository from "../repositories/practitioner_poli-repository.js";
import LokasiRepository from "../repositories/lokasi-repository.js";
import { isCodeOrnameAlredyExist } from "../helpers/helper.js";
import { PractitionerModel } from "@adameds/model-sdk/datamaster";

export default class PractitionerService {
  static async createPractitioner(data) {
    data.uuid = uuidv7();
    ZodValidator.validate(PractitionerValidation.CREATE_DOKTER, data);
    const isPractitioenrExist = await PractitionerRepository.findByBpjsCode(data.code_bpjs, data.faskes_uuid);
    if (isPractitioenrExist) {
      throw new HttpException(generateErrorResponse("Gagal", "conflic", `practisioner dengan kode bpjs ${data.code_bpjs} sudah terdaftar`), HttpStatus.CONFLIC);
    }
    const parctitonerPoliList = data.practitioner_poli
      .map((p) => {
        return {
          lokasi_uuid: p.lokasi_uuid,
          name: p.name,
          practitioner_uuid: data.uuid,
          status: data.status,
          faskes_uuid: data.faskes_uuid,
        };
      })
      .filter((d) => d !== null || d !== undefined);

    await sequelizeInstance.transaction(async (tr) => {
      await Promise.all([PractitionerRepository.addPractitioner(data, tr), PractitionerPoliRepository.saveAll(parctitonerPoliList, tr)]);
    });
    return generateSuccessResponse(`Berhasil menambahkan practisioner`);
  }

  static async createPractitionerNonDoctor(data) {
    return db.transaction(async (transaction) => {
      const validationResult = ZodValidator.validate(PractitionerValidation.CREATE_NON_DOKTER, data);
      if (validationResult.errors) {
        throw new ValidationException({
          message: messageErrorSave,
          errors: validationResult.errors,
        });
      }
      if (data.code_bpjs) {
        const existingCodePractitioner = await PractitionerRepository.findPractitionerByCodeBpjs(data.code_bpjs);

        if (existingCodePractitioner) {
          throw new ConflictException();
        }
      }

      await PractitionerRepository.addPractitioner(data, transaction);
      return successResponse(messageSuccessSave);
    });
  }

  static async updatePractitioner(updateRequest) {
    ZodValidator.validate(PractitionerValidation.UPDATE_DOKTER, updateRequest);
    const isPractitioenrExist = await PractitionerRepository.findByBpjsCode(updateRequest.code_bpjs, updateRequest.faskes_uuid);
    if (!isPractitioenrExist) {
      throw new HttpException(generateErrorResponse("Gagal", "notfound", `practisioner dengan kode bpjs ${updateRequest.code_bpjs} tidak ditemukan`), HttpStatus.NOT_FOUND);
    }
    let parctitonerPoliList = updateRequest.practitioner_poli.map((p) => {
      return {
        lokasi_uuid: p.lokasi_uuid,
        practitioner_uuid: updateRequest.uuid,
        status: updateRequest.status,
        faskes_uuid: updateRequest.faskes_uuid,
      };
    });
    const practitionerPolis = await PractitionerPoliRepository.findAllIn(parctitonerPoliList);
    // priksa praktisioner poli valid
    practitionerPolis.forEach((p) => {
      const isExist = parctitonerPoliList.find((pl) => pl.practitioner_uuid === p.practitioner_uuid);
      if (!isExist) {
        throw new HttpException(generateErrorResponse("Gagal", "notfound", `lokasi ${p.lokasi_uuid} tidak ditemukan`), HttpStatus.NOT_FOUND);
      }
    });

    // prisksa apkah lokasi valid
    const lokasiList = await LokasiRepository.findAllByUuidIn(
      parctitonerPoliList.map((p) => p.lokasi_uuid),
      updateRequest.faskes_uuid
    );
    parctitonerPoliList.forEach((l) => {
      const isExist = lokasiList.find((pl) => pl.uuid === l.lokasi_uuid);
      if (!isExist) {
        throw new HttpException(generateErrorResponse("Gagal", "notfound", `lokasi ${l.lokasi_uuid} tidak ditemukan`), HttpStatus.NOT_FOUND);
      }
    });

    await sequelizeInstance.transaction(async (tr) => {
      parctitonerPoliList = parctitonerPoliList.map(async (p) => {
        const practitionerPoli = practitionerPolis.find((pp) => pp.practitioner_uuid === p.practitioner_uuid);
        if (!practitionerPoli) {
          throw new HttpException(generateErrorResponse("Gagal", "notfound", `praktisioner poli tidak ditemukan`), HttpStatus.NOT_FOUND);
        }
        await PractitionerPoliRepository.updete({ ...practitionerPoli, ...p }, tr);
      });
      const affected = await PractitionerRepository.update({ ...updateRequest, ...isPractitioenrExist }, tr);

      if (affected !== 1) {
        throw new HttpException(generateErrorResponse("Gagal", "internal server error", "gagal update practisioner"), HttpStatus.INTERNAL_SERVER_ERROR);
      }
    });
    return generateSuccessResponse("Berhasil update practisioner");
  }

  static async updatePractitionerNonDokter(updateRequest) {
    ZodValidator.validate(PractitionerValidation.UPDATE_NON_DOKTER, updateRequest);
    const practitioner = await PractitionerRepository.findByUuid(updateRequest.uuid, updateRequest.faskes_uuid);
    if (!practitioner) {
      throw new HttpException(generateErrorResponse("Gagal", "notfound", `practisioner dengan uuid ${updateRequest.uuid} tidak ditemukan`), HttpStatus.NOT_FOUND);
    }
    await sequelizeInstance.transaction(async tr => {
      console.log({...practitioner, ...updateRequest})
      const affected = await PractitionerRepository.update({...updateRequest, ...practitioner}, tr);
      if(affected !== 1){
        throw new HttpException(generateErrorResponse("Gagal", "internal server error", "gagal update practisioner non dokter"), HttpStatus.INTERNAL_SERVER_ERROR);
      }
      console.log(affected)
    })
    return generateSuccessResponse("Berhasil update practisioner non dokter");
  }

  static async getAllPractitioner(name, doctor, non_doctor, page, pageSize, faskes_uuid) {
    const resultPractitioner = await PractitionerRepository.getAllPractitioner(faskes_uuid);

    const practitionerList = Utils.convertSequelizeResultToSnakeCase(resultPractitioner);
    const practitionerUuids = practitionerList.map((practitioner) => practitioner.uuid);

    const practitionerPoli = await PractitionerPoliService.getAllPractitionerPoliByPractitionerUuids(practitionerUuids);

    const lokasiUuids = practitionerPoli.map((poli) => poli.lokasi_uuid);
    const lokasi = await LokasiService.getLokasiNameByUuids(lokasiUuids);

    const result = await Promise.all(
      practitionerList.map(async (practitioner) => {
        const relatedPoli = await this.mapPoli(
          practitionerPoli.filter((poli) => poli.practitioner_uuid === practitioner.uuid),
          lokasi
        );

        const relatedPegawai = await PegawaiService.getPegawaiByUuid(practitioner.pegawai_uuid);

        return {
          ...practitioner,
          practitioner_poli: relatedPoli.length > 0 ? relatedPoli : null,
          detail_pegawai: relatedPegawai ?? null,
        };
      })
    );

    let filteredResult = name ? result.filter((practitioner) => practitioner.detail_pegawai?.name.toLowerCase().includes(name.toLowerCase())) : result;

    if (doctor == "true" && non_doctor != "true") {
      filteredResult = filteredResult.filter((practitioner) => practitioner.is_doctor);
    } else if (non_doctor == "true" && doctor != "true") {
      filteredResult = filteredResult.filter((practitioner) => !practitioner.is_doctor);
    }

    const { paginatedResult, paginationInfo } = this.paginateResults(filteredResult, parseInt(page) || 1, parseInt(pageSize) || 10);

    return Result.responseWithPaginate(messageSuccessShow, paginationInfo, paginatedResult);
  }

  static mapPoli = (poli, lokasi) => {
    return poli.map((p) => {
      const lokasiInfo = lokasi.find((l) => l.uuid === p.lokasi_uuid);
      return {
        uuid: p.uuid,
        lokasi_uuid: p.lokasi_uuid,
        lokasi_name: lokasiInfo ? lokasiInfo.name : null,
      };
    });
  };

  static paginateResults(result, page, pageSize) {
    const totalItems = result.length;
    const startIndex = (page - 1) * pageSize;
    const endIndex = page * pageSize;
    const paginatedResult = result.slice(startIndex, endIndex);
    const paginationInfo = { page, page_size: pageSize, total: totalItems };

    return { paginatedResult, paginationInfo };
  }

  static async exportPractitioner() {
    const result = await PractitionerRepository.exportPractitioner();
    return successResponse(messageSuccessExport, result);
  }

  static async getAllPractitionerAktif(request) {
    const result = await PractitionerRepository.getAllPractitionerAktif(request);
    return successResponse(messageSuccessShow, result);
  }

  static async getPractitionerById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }
    const practitioner = await PractitionerRepository.findPractitionerById(uuid);
    if (!practitioner) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }
    const detailPegawai = await PegawaiService.getPegawaiByUuid(practitioner.pegawai_uuid);
    const practitionerPoli = await PractitionerPoliService.getAllPractitionerPoliByPractitionerUuid(uuid);
    const lokasiUuids = practitionerPoli.map((poli) => poli.lokasi_uuid);
    const lokasiInfo = await LokasiService.getLokasiNameByUuids(lokasiUuids);
    const practitionerPoliWithLokasi = practitionerPoli.map((poli) => {
      const lokasi = lokasiInfo.find((l) => l.uuid === poli.lokasi_uuid);
      return {
        ...poli,
        lokasi_name: lokasi ? lokasi.name : null,
      };
    });
    const result = {
      ...Utils.convertSequelizeResultToSnakeCase(practitioner),
      detail_pegawai: detailPegawai,
      practitioner_poli: practitionerPoliWithLokasi,
    };

    return Result.responseMessagePayload(messageSuccessShow, result);
  }

  static async deletePractitioner(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorDelete);
    }

    const existingPractitioner = await PractitionerRepository.findPractitionerById(uuid);
    if (!existingPractitioner) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await PractitionerRepository.deletePractitioner(existingPractitioner);
    return successResponse(messageSuccessDelete);
  }
}
