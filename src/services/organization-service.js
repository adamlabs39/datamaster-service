import ValidationException from "../errors/validation-exception.js";
import OrganizationRepository from "../repositories/organization-repository.js";
import OrganizationValidation from "../validations/organization-validation.js";
import ZodValidator from "../validations/validator.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import SatuSehatId from "../helpers/axios-instance.js";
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
import KelurahanService from "./kelurahan-service.js";
import Result from "../response/result.js";
import { ZodError } from "zod";
import { error, log } from "console";
import { or } from "sequelize";
import { isCodeOrnameAlredyExist, isThereDuplicate, parseExcel } from "../helpers/helper.js"
import { uuidv7 } from "uuidv7";
import { AddressRepository } from "../repositories/address-repository.js";
import { generateErrorResponse, generateSuccessResponse } from "../helpers/generate-message.js";
import { HttpException, HttpStatus } from "../errors/http-exception.js"
import db from "../configurations/database.js";
import KelurahanRepository from "../repositories/kelurahan-repository.js";
import { PartOfOrganizationRepository } from "../repositories/part-of-organization-repository.js";
import sequelizeInstance from "@adameds/model-sdk/instance";
import { OrganizationModel } from "@adameds/model-sdk/datamaster";
export default class OrganizationService {

  static async createOrganization(data) {
    await isCodeOrnameAlredyExist(data, OrganizationModel, ["id", "uuid", "faskes_uuid", "code", "name", "phone", "email", "url", "address_uuid", "satu_sehat_id", "status", "organization_ihs_number", "createdAt", "updatedAt", "deletedAt"]);
    let partOfOrganization;
    if(data?.part_of_name){
      partOfOrganization = await OrganizationRepository.findByNameEqual(data.part_of_name, data.faskes_uuid);
      if(partOfOrganization == null) {
        partOfOrganization = await PartOfOrganizationRepository.findByName(data.part_of_name);
        if(partOfOrganization == null) {
          throw new HttpException(
            generateErrorResponse("Gagal", "invalid", `part_of_name ${data.part_of_name} tidak ada dalam sistem`), HttpStatus.NOT_FOUND
          )
        }
      }
    }

    if(partOfOrganization !== undefined){
      data.part_of = partOfOrganization.uuid;
      delete data.part_of_name;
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

  static async exportOrganization() {
    const result = await OrganizationRepository.exportOrganization();
    return successResponse(messageSuccessExport, result);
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
        kode_pos: row.values[12].toString(),
        alamat: row.values[13],
        part_of_name: row.values[14] == "-" || row.values[14] == undefined ? null : row.values[14],
        status: true
      })      
    });
    ZodValidator.validate(OrganizationValidation.IMPORT, organizationList);
    isThereDuplicate(organizationList.map(o => o.code.toLowerCase()), "code");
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
    await db.transaction(async tr => {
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

  static async getAllOrganizationAktif() {
    const result = await OrganizationRepository.getAllOrganizationAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getOrganizationById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const result = await OrganizationRepository.findOrganizationByUuid(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }
    const detailOrganization = Utils.convertSequelizeResultToSnakeCase(result);
    const code = detailOrganization.address_code;

    const provinsiCode = code.slice(0, 2);
    const kabupatenCode = code.slice(0, 4);
    const kecamatanCode = code.slice(0, 6);
    const kelurahanCode = code;

    // Mengambil data dari repository
    const [provinsi, kabupaten, kecamatan, kelurahan] = await Promise.all([
      ProvinceService.getProvinceByCode(provinsiCode),
      KabupatenService.getKabupatenByCode(kabupatenCode),
      KecamatanService.getKecamatanByCode(kecamatanCode),
      KelurahanService.getKelurahanByCode(kelurahanCode),
    ]);

    const detailAlamat = {
      provinsi: {
        code: provinsiCode,
        nama: provinsi.name,
      },
      kabupaten: {
        code: kabupatenCode,
        nama: kabupaten.name,
      },
      kecamatan: {
        code: kecamatanCode,
        nama: kecamatan.name,
      },
      kelurahan: {
        code: kelurahanCode,
        nama: kelurahan.name,
      },
    };

    const data = { ...detailOrganization, detail_alamat: detailAlamat };

    return Result.responseMessagePayload(messageSuccessShow, data);
  }

  static async deleteOrganization(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const result = await OrganizationRepository.findOrganizationByUuid(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }
    await OrganizationRepository.deleteOrganization(result);
    return successResponse(messageSuccessDelete);
  }
}
