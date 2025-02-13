import PractitionerValidation from "../validations/practitioner-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import successResponse from "../response/result-response.js";
import PractitionerRepository from "../repositories/practitioner-repository.js";
import {
  messageErrorDataNotFound,
  messageErrorDelete,
  messageErrorShow,
  messageSuccessDelete,
  messageSuccessExport,
  messageSuccessShow } from "../validations/message-validation-error.js";
import NotFoundException from "../errors/notfound-exception.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import Result from "../response/result.js";
import sequelizeInstance from "@adameds/model-sdk/instance";
import PegawaiService from "./pegawai-service.js";
import LokasiService from "./lokasi-service.js"; 
import { uuidv7 } from "uuidv7";
import { HttpException, HttpStatus } from "../errors/http-exception.js";
import { generateErrorResponse, generateSuccessResponse } from "../helpers/generate-message.js";
import LokasiRepository from "../repositories/lokasi-repository.js";
import { PegawaiModel, PractitionerModel } from "@adameds/model-sdk/datamaster";
import { affectedRowMustBeOne, isUuidExist } from "../helpers/helper.js";
import PegawaiRepository from "../repositories/pegawai-repository.js";

export default class PractitionerService {
  static async createPractitioner(data) {
    data.uuid = uuidv7();
    ZodValidator.validate(PractitionerValidation.CREATE_DOKTER, data);
    const isPractitioenrExist = await PractitionerRepository.findByBpjsCode(data.code_bpjs, data.faskes_uuid);
    if (isPractitioenrExist) {
      throw new HttpException(generateErrorResponse("Gagal", "conflic", `practisioner dengan kode bpjs ${data.code_bpjs} sudah terdaftar`), HttpStatus.CONFLIC);
    }
    const lokasiUuidList = data.poli_pelayanan.map(p => p.lokasi_uuid);
    let masterLokasi = await LokasiRepository.findAllByUuidIn(lokasiUuidList, data.faskes_uuid);
    let partOfLokasi = await LokasiRepository.findAllByUuidIn(lokasiUuidList, data.faskes_uuid);
    lokasiUuidList.forEach((l, index) => {
     let isExist = masterLokasi.find(m => m.uuid == l);
     if(!isExist){
      isExist = partOfLokasi.find(prl => prl.uuid == l);
      if(!isExist){
        throw new HttpException(
          generateErrorResponse("Gagal", "notfound", `lokasi_uuid ${l} tidak ditemukan`), HttpStatus.NOT_FOUND
        )
      }
      data.poli_pelayanan[index].name = isExist.name;
    }
    data.poli_pelayanan[index].name = isExist.name;
    })
    data.poli_pelayanan = JSON.stringify(data.poli_pelayanan);
    await sequelizeInstance.transaction(async (tr) => {
      await Promise.all([
        PractitionerRepository.addPractitioner(data, tr),
      ]) 
    });
    return generateSuccessResponse(`Berhasil menambahkan practisioner`);
  }

  static async createPractitionerNonDoctor(data) {
    ZodValidator.validate(PractitionerValidation.CREATE_NON_DOKTER, data);
    const pegawai = await PegawaiRepository.findByUuid({faskes_uuid: data.faskes_uuid, uuid: data.pegawai_uuid}, PegawaiModel);
    if(!pegawai){
      throw new HttpException(
        generateErrorResponse("Gagal", "notfound", `pegawai_uuid ${data.pegawai_uuid} tidak ditemukan`), HttpStatus.NOT_FOUND
      )
    }
    await sequelizeInstance.transaction(async tr => {
      await PractitionerRepository.addPractitioner(data, tr);
    });
    return generateSuccessResponse('Berhasil memnambahkan praktisioner non dokter');
  }

  static async updatePractitioner(request) {
    ZodValidator.validate(PractitionerValidation.UPDATE_DOKTER, request);
    const [practitioner, pegawai] = await Promise.all([
      PractitionerRepository.findByUuidIncludePractitionerPoli({uuid: request.uuid, faskes_uuid: request.faskes_uuid}),
      PegawaiRepository.findByUuid({faskes_uuid: request.faskes_uuid, uuid: request.pegawai_uuid}, PegawaiModel)
    ])
    if(!practitioner) throw new HttpException(
      generateErrorResponse("Gagal", "notfound", `practitioner dengan uuid ${request.uuid} tidak ditemukan`), HttpStatus.NOT_FOUND
    )
    if(!pegawai) throw new HttpException(
      generateErrorResponse("Gagal", "notfound", `pegawai dengan uuid ${request.pegawai_uuid} tiidak ditemukan`), HttpStatus.NOT_FOUND
    )
    const lokasiUuidList = request.poli_pelayanan.map(p => p.lokasi_uuid);
    let masterLokasi = await LokasiRepository.findAllByUuidIn(lokasiUuidList, request.faskes_uuid);
    let partOfLokasi = await LokasiRepository.findAllByUuidIn(lokasiUuidList, request.faskes_uuid);
    lokasiUuidList.forEach((l, index) => {
     let isExist = masterLokasi.find(m => m.uuid == l);
     if(!isExist){
      isExist = partOfLokasi.find(prl => prl.uuid == l);
      if(!isExist){
        throw new HttpException(
          generateErrorResponse("Gagal", "notfound", `lokasi_uuid ${l} tidak ditemukan`), HttpStatus.NOT_FOUND
        )
      }
      request.poli_pelayanan[index].name = isExist.name;
    }
    request.poli_pelayanan[index].name = isExist.name;
    });
    request.poli_pelayanan = JSON.stringify(request.poli_pelayanan);
    await sequelizeInstance.transaction(async tr => {
      await PractitionerRepository.update(request, tr);
    })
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
