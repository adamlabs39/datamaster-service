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

export default class OrganizationService {
  static async createOrganization(data) {
    const validationResult = ZodValidator.validate(
      OrganizationValidation.CREATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCode = await OrganizationRepository.findOrganizationByCode(
      data.code
    );
    if (existingCode) {
      throw new ConflictException();
    }

    if (data.part_of) {
      const partOf = await OrganizationRepository.findOrganizationByUuid(
        data.part_of
      );

      if (partOf) {
        data.part_of_name = partOf.name;
      }
    }

    // const existingSatuSehatId =
    //   await OrganizationRepository.findOrganizationBySatuSehatID(data.code);
    await OrganizationRepository.addOrganization({
      ...data,
      satu_sehat_id: null,
    });
    return successResponse(messageSuccessSave);
  }

  static async exportOrganization() {
    const result = await OrganizationRepository.exportOrganization();
    return successResponse(messageSuccessExport, result);
  }

  static async importOrganization(faskesUuid, filePath) {
    const fileBuffer = await fs.readFile(filePath);
    const data = xlsx.parse(fileBuffer);
    data[0].data.shift();
    data[0].data.map((org) => {
      return {
        faskes_uuid: faskesUuid,
        code: org[1],
        name: org[2],
        phone: org[3],
        email: org[4],
        url: org[5],
        address_code: org[6],
        part_of: "",
        status: true,
        alamat: "",
        kode_pos: "",
      }
    });

    // buatkan saya untuk import data organization dari file excel



    // total_import = data[0].data.length - 1;

    // for (let i = 1; i < data[0].data.length; i++) {
    //   const [
    //     no,
    //     code,
    //     name,
    //     noHp,
    //     email,
    //     url,
    //     provinsi,
    //     kabupaten,
    //     kecamatan,
    //     kelurahan,
    //     kode_pos,
    //     alamat,
    //     partOf,
    //   ] = data[0].data[i];

    //   try {
    //     // const partOfId = await OrganizationRepository.findOrganizationByCode(
    //     //   partOf
    //     // );
    //     let addressCode = null;

    //     // Menggunakan metode pencarian bertingkat
    //     const prov = await ProvinceService.getProvinceByName(provinsi);
    //     if (prov) {
    //       const kab = await KabupatenService.getKabupatenByName(
    //         kabupaten,
    //         prov.code
    //       );
    //       if (kab) {
    //         const kec = await KecamatanService.getKecamatanByName(
    //           kecamatan,
    //           kab.code
    //         );
    //         if (kec) {
    //           const kel = await KelurahanService.getKelurahanByName(
    //             kelurahan,
    //             kec.code
    //           );
    //           if (kel) {
    //             addressCode = kel.code;
    //           }
    //         }
    //       }
    //     }

    //     // Validasi dan penyimpanan data
    //     const validationResult = ZodValidator.validate(
    //       OrganizationValidation.CREATE,
    //       {
    //         code,
    //         name,
    //         email,
    //         phone: noHp,
    //         address_code: addressCode,
    //         url,
    //         part_of: partOf,
    //         status: true,
    //       }
    //     );

    //     if (validationResult.part_of) {
    //       const partOf = await OrganizationRepository.findOrganizationByName(
    //         validationResult.part_of
    //       );

    //       if (partOf) {
    //         validationResult.part_of = partOf.uuid;
    //         validationResult.part_of_name = partOf.name;
    //       } else {
    //         validationResult.part_of = null;
    //       }
    //     }

    //     await OrganizationRepository.addOrganization({
    //       faskes_uuid: faskesUuid,
    //       ...validationResult,
    //     });

    //     success++;
    //   } catch (e) {
    //     if (e instanceof ZodError) {
    //       e.errors.forEach((err) => {
    //         mError.push({
    //           row: no,
    //           field: err.path.join("."),
    //           message: err.message,
    //         });
    //       });
    //     } else {
    //       if (e.errors) {
    //         e.errors.forEach((err) => {
    //           mError.push({
    //             row: no,
    //             field: err.path ?? "Unknown",
    //             message: err.message ?? messageErrorSave,
    //           });
    //         });
    //       } else {
    //         mError.push({
    //           row: no,
    //           message: e.message ?? messageErrorSave,
    //         });
    //       }
    //     }
    //     failed++;
    //   }
    // }

    // return Result.responseMessagePayload(messageSuccessImport, {
    //   total_import: total_import,
    //   success: success,
    //   failed: failed,
    //   errors: mError,
    // });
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

  static async getAllOrganization(name, page, pageSize) {
    const result = await OrganizationRepository.getAllOrganization(
      name,
      page,
      pageSize
    );

    const organizationList = Utils.convertSequelizeResultToSnakeCase(
      result.organizationList
    );

    const addressCodes = organizationList.map((org) => org.address_code);
    const uniqueAddressCodes = [...new Set(addressCodes)];

    
    const addressDetails = await Promise.all(
      uniqueAddressCodes.map(async (code) => {
        const provinsiCode = code.slice(0, 2);
        const kabupatenCode = code.slice(0, 4);
        const kecamatanCode = code.slice(0, 6);
        const kelurahanCode = code;

        const [provinsi, kabupaten, kecamatan, kelurahan] = await Promise.all([
          ProvinceService.getProvinceByCode(provinsiCode),
          KabupatenService.getKabupatenByCode(kabupatenCode),
          KecamatanService.getKecamatanByCode(kecamatanCode),
          KelurahanService.getKelurahanByCode(kelurahanCode),
        ]);

        log(provinsi)
        return {
          code,
          detail_alamat: {
            provinsi: { code: provinsiCode, nama: provinsi.name },
            kabupaten: { code: kabupatenCode, nama: kabupaten.name },
            kecamatan: { code: kecamatanCode, nama: kecamatan.name },
            kelurahan: { code: kelurahanCode, nama: kelurahan.name },
          },
        };
      })
    );

    const addressMap = new Map(
      addressDetails.map((detail) => [detail.code, detail.detail_alamat])
    );

    const data = organizationList.map((organization) => ({
      ...organization,
      detail_alamat: addressMap.get(organization.address_code),
    }));

    const paginationInfo = {
      page: result.paginationInfo.totalPages,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    };

    return Result.responseWithPaginate(
      messageSuccessShow,
      paginationInfo,
      data
    );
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
