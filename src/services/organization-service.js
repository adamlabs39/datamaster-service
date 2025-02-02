import ValidationException from "../errors/validation-exception.js";
import OrganizationRepository from "../repositories/organization-repository.js";
import OrganizationValidation from "../validations/organization-validation.js";
import ZodValidator from "../validations/validator.js";
import successResponse from "../response/result-response.js";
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
import ProvinceService from "./province-service.js";
import KabupatenService from "./kabupaten-service.js";
import KecamatanService from "./kecamatan-service.js";
import Result from "../response/result.js";
import { isCodeOrnameAlredyExist, isThereDuplicate, parseExcel } from "../helpers/helper.js"
import { uuidv7 } from "uuidv7";
import { AddressRepository } from "../repositories/address-repository.js";
import { generateErrorResponse, generateSuccessResponse } from "../helpers/generate-message.js";
import { HttpException, HttpStatus } from "../errors/http-exception.js"
import sequelizeInstance from "@adameds/model-sdk/instance";
import KelurahanRepository from "../repositories/kelurahan-repository.js";
import { PartOfOrganizationRepository } from "../repositories/part-of-organization-repository.js";
import { OrganizationModel, PartOfOrganizationModel } from "@adameds/model-sdk/datamaster";
import { GlobalValidation } from "../validations/global-validation.js";
export default class OrganizationService {


  static async findAllPartOf(request) {
    const { data, properties } = await PartOfOrganizationRepository.findAll(request);
    return generateSuccessResponse("Berhasil menampilkan semua data part of organization", data, properties);
  }


  static async createOrganization(data) {
    await isCodeOrnameAlredyExist(data, OrganizationModel);
    let partOfOrganization;
    if(data?.part_of){
      partOfOrganization = await OrganizationRepository.findByNameEqual(data.part_of, data.faskes_uuid);
      if(partOfOrganization == null) {
        partOfOrganization = await PartOfOrganizationRepository.findByName(data.part_of);
        if(partOfOrganization == null) {
          throw new HttpException(
            generateErrorResponse("Gagal", "invalid", `part_of ${data.part_of} tidak ada dalam sistem`), HttpStatus.NOT_FOUND
          )
        }
      }
    }

    if(partOfOrganization !== undefined){
      data.part_of = partOfOrganization.uuid;
      ZodValidator.validate(OrganizationValidation.CREATE_PART_OF_ORG, data);
      await sequelizeInstance.transaction(async tr => {
        await PartOfOrganizationRepository.save(data, tr);
      });
      return generateSuccessResponse(`Berhasil menambahkan part of dari organisasi ${partOfOrganization.name}`);
    }
    else {
      ZodValidator.validate(OrganizationValidation.CREATE, data);
      await sequelizeInstance.transaction(async tr => {
        await OrganizationRepository.save(data, tr);
      });
      return generateSuccessResponse(`Berhasil menambahkan organisasi ${data.name}`);
    }
  }

  static async exportOrganization(faskes_uuid) {
    const result = await OrganizationRepository.exportOrganization(faskes_uuid);
    return generateSuccessResponse("Berhasil export organisasi", result);
  }


  static async importOrganization(faskesUuid, filePath) {
    const data = await parseExcel(filePath);
    const organizationList = new Array();
    data.eachRow((row, index) => {
      if(index == 1) return;
      organizationList.push({
        uuid: uuidv7(),
        faskes_uuid: faskesUuid,
        organization_ihs_number: row.values[2].toString(),
        code: row.values[3] !== undefined ? row.values[3].toString() : null,
        name: row.values[4],
        phone: row.values[5],
        email: row.values[6],
        url: row.values[7].text !== undefined? row.values[7].text : row.values[7],
        province: row.values[8],
        kabupaten: row.values[9],
        kecamatan: row.values[10],
        keluarahan: row.values[11],
        kode_pos: row.values[12] === undefined ? null : row.values[12].toString(),
        alamat: row.values[13],
        part_of_name: row.values[14] == "-" || row.values[14] == undefined ? null : row.values[14],
        status: true
      })      
    });
    ZodValidator.validate(OrganizationValidation.IMPORT, organizationList);
    isThereDuplicate(organizationList.map(o => {
      if(o.code) return o.code.toLowerCase();
    }).filter(d => d !== undefined), "code");
    
    ZodValidator.validate(OrganizationValidation.IMPORT, organizationList);
    const provinceNameList = [];
    const kabupatenNameList = [];
    const kecamatanNameList = [];
    const partOfNameList = [];
    const addressList = [];
    const vilageNameList = [];
    organizationList.forEach(o => {
      if(!provinceNameList.includes(o.province)) provinceNameList.push(o.province);
      if(!kabupatenNameList.includes(o.kabupaten)) kabupatenNameList.push(o.kabupaten);
      if(!kecamatanNameList.includes(o.kecamatan)) kecamatanNameList.push(o.kecamatan);
      if(!partOfNameList.includes(o.part_of_name)) partOfNameList.push(o.part_of_name);
      if(!vilageNameList.includes(o.keluarahan)) vilageNameList.push(o.keluarahan);
      return;
    })
    const [ kabupatenList, kecamatanList, provinceList, keluarahanList ] = await Promise.all([
      KabupatenService.findAllByNameIn(kabupatenNameList),
      KecamatanService.findAllByNameIn(kecamatanNameList),
      ProvinceService.findAllByNameIn(provinceNameList),
      KelurahanRepository.findAllByNameIn(vilageNameList)
    ]);

    const pNameList = provinceList.map(p => p.name.toLowerCase());
    provinceNameList.forEach(p => {
      if(!pNameList.includes(p.toLowerCase())){
        throw new HttpException(
          generateErrorResponse("Gagal", "bad request", `provinsi ${p} tidak ada dalam sistem`), HttpStatus.BAD_REQUEST
        )
      }
    })

    const kNameList = kabupatenList.map(k => k.name.toLowerCase().replace(/kota|kab.?/gi, "").replace(/\s+/g, "").trim());
    kabupatenNameList.forEach(kb => {
      if(!kNameList.includes(kb.toLowerCase())){
       throw new HttpException(
         generateErrorResponse("Gagal", "bad request", `kabupaten/kota ${kb} tidak ada dalam sistem`), HttpStatus.BAD_REQUEST
       )
      }
    })

    const kcNameList = kecamatanList.map(kcm => kcm.name.toLowerCase());
    const kcCodeList = kecamatanList.map(kcm => kcm.code);
    const kbCodeList = kabupatenList.map(kb => kb.code);
    kecamatanNameList.forEach(kl => {
      if(!kcNameList.includes(kl.toLowerCase())) {
        kcCodeList.forEach(kc => {
          if(!kbCodeList.includes(kc)){
            throw new HttpException(
              generateErrorResponse("Gagal", "bad request", `kecamatan ${kl} belum ada dalam sistem`)
            )
          }
        })
      }
    })

    organizationList.forEach((o, index) => {
      const addressUuid = uuidv7();
      const province = provinceList.find(p => p.name.toLowerCase().includes(o.province.toLowerCase()));
      const kabupaten = kabupatenList.find(k => k.name.toLowerCase().includes(o.kabupaten.toLowerCase()));
      const kecamatan = kecamatanList.find(k => {
        if(k.name.toLowerCase().includes(o.kecamatan.toLowerCase()) && k.kabupaten_code == kabupaten.code) return k;
        else return;
      });
      const kelurahan = keluarahanList.find(k => {
        if(k.kecamatan_code == kecamatan.code && k.name.toLowerCase().includes(o.keluarahan.toLowerCase())){
          return k;
        }
        else return;
      });

      organizationList[index].address_uuid = addressUuid;
      addressList.push({
        uuid: addressUuid,
        faskesUuid: faskesUuid,
        fullAddress: o.alamat,
        prov: province.code,
        district: kecamatan.code,
        city: kabupaten.code,
        village: kelurahan.code,
        postalCode: o.kode_pos,
        country: "Indonesia"
      });
      delete organizationList[index].province;
      delete organizationList[index].kabupaten;
      delete organizationList[index].kecamatan;
    });
    let partOfOrganizationList = [];
    const orgList = [];
    organizationList.forEach((o) => {
      if(o.part_of_name == null || o.part_of_name == "-"){
        orgList.push(o);
      }else {
        partOfOrganizationList.push({
          name: o.name,
          part_of: o.part_of_name,
          code: o.code
        })
      }
    });
    partOfOrganizationList = partOfOrganizationList.map((p) => {
      return orgList.map(org => {
        if(p.part_of === org.name){
          return {
            name: p.name,
            faskes_uuid: org.faskes_uuid,
            part_of: org.uuid,
            code: p.code
          }
        }
      }).filter(o => o !== undefined);
    }).filter(p => p  !== undefined)[0];
    await sequelizeInstance.transaction(async tr => {
      await Promise.all([
        OrganizationRepository.saveAll(orgList, tr),
        AddressRepository.saveAll(addressList, tr),
        PartOfOrganizationRepository.saveAll(partOfOrganizationList, tr)
      ]);
    })
    return generateSuccessResponse("Berhasil import organization");
  }

  static async updateOrganization(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit);
    }

    const validationResult = ZodValidator.validate(
      OrganizationValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingOrganization =
      await OrganizationRepository.findOrganizationByUuid(uuid);
    if (!existingOrganization) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingOrganization.code) {
        const existingCode =
          await OrganizationRepository.findOrganizationByCode(data.code);
        if (existingCode) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    if (data.part_of) {
      const partOf = await OrganizationRepository.findOrganizationByUuid(
        data.part_of
      );

      if (partOf) {
        data.part_of_name = partOf.name;
      }
    }

    await OrganizationRepository.updateOrganization(existingOrganization, data);
    return successResponse(messageSuccessEdit);
  }

  
  static async getAllOrganization(name, page, pageSize,order_by, faskesUuid) {
    const result = await OrganizationRepository.getAllOrganization(name, page, pageSize, order_by, faskesUuid);
    return generateSuccessResponse("Berhasil menampilkan semua data organization", result.organizationList, result.paginationInfo);
  }

  static async getAllOrganizationAktif(faskes_uuid) {
    const result = await OrganizationRepository.getAllOrganizationAktif(faskes_uuid);
    return successResponse(messageSuccessShow, result);
  }

  static async getOrganizationById(request) {
    ZodValidator.validate(OrganizationValidation.FIND_BY_UUID, request);
    const organization = await OrganizationRepository.findByUuid(request.uuid, request.faskes_uuid);
    if(!organization){
      throw new HttpException(
        generateErrorResponse("Gagal", "notfound", `organisasi dengan uuid ${request.uuid} tidak ditemukan`), HttpStatus.NOT_FOUND
      )
    }
    return generateSuccessResponse("Berhasil menampilkan organization", organization ?? {});
  }

  static async deleteOrganization(request) {
    ZodValidator.validate(GlobalValidation.UUID_FASKES_UUID, request);
    let org;
    org = await OrganizationRepository.findByUuid(request.uuid, request.faskes_uuid);
    if(!org){
      org = await PartOfOrganizationRepository.findByUuid(request.faskes_uuid, request.uuid);
      if(!org) {
        throw new HttpException(
          generateErrorResponse("Gagal", "notfound", `organisasi dengan uuid ${request.uuid} tidak ditemukan`), HttpStatus.NOT_FOUND
        )
      }
      await sequelizeInstance.transaction(async tr => {
        await PartOfOrganizationRepository.delete(org, PartOfOrganizationModel, tr);
      })
      return generateSuccessResponse(`Berhasil menghapus organisasi ${org.name}`);
    }
    else {
      await sequelizeInstance.transaction(async tr => {
        await OrganizationRepository.delete(org, OrganizationModel, tr)
      });
      return generateSuccessResponse(`Berhasil menghapus organisasi ${org.name}`);
    }
  }
}
