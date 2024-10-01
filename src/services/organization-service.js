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
  messageErrorShow,
  messageErrorUuidNotValid,
  messageSuccessDelete,
  messageSuccessEdit,
  messageSuccessExport,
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

    let partOfName = null;
    if (data.part_of) {
      const partOf = await OrganizationRepository.findOrganizationByUuid(
        data.part_of
      );

      if (partOf) {
        partOfName = partOf.name;
      }
    }

    // const existingSatuSehatId =
    //   await OrganizationRepository.findOrganizationBySatuSehatID(data.code);
    await OrganizationRepository.addOrganization({
      ...data,
      satu_sehat_id: null,
      part_of_name: partOfName,
    });
    return successResponse(messageSuccessSave);
  }

  static async exportOrganization() {
    const result = await OrganizationRepository.exportOrganization();
    return successResponse(messageSuccessExport, result);
  }

  // Import all Organization
  static async importOrganization(filePath) {
    let dataValid = [];
    let error = [];

    try {
      // Membaca file dari disk
      const fileBuffer = await fs.readFile(filePath);

      // Mengurai file Excel yang diterima sebagai buffer
      const data = xlsx.parse(fileBuffer);

      // check banyak sheet
      // for (let s = 0; s < data.length; s++) {
      // check data sheet 0
      for (let i = 1; i < data[0].data.length; i++) {
        const no = data[0].data[i][0];
        const faskes_uuid = data[0].data[i][1];
        const kode = data[0].data[i][2];
        const name = data[0].data[i][3];
        const phone = String(data[0].data[i][4]);
        const email = data[0].data[i][5];
        const url = data[0].data[i][6];
        const address_uuid = data[0].data[i][7];
        const part_of_name = data[0].data[i][8];
        const part_of = data[0].data[i][9];
        const satu_sehat_id = data[0].data[i][10];
        const status = data[0].data[i][11];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kode || kode == undefined) {
          error.push("Kode Organization Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push(
            "Name Organization UUID Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (!phone || phone == undefined) {
          error.push("Phone Organization Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!email || email == undefined) {
          error.push("Email Organization Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!url || url == undefined) {
          error.push("URL Organization Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!address_uuid || address_uuid == undefined) {
          error.push("Address UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!satu_sehat_id || satu_sehat_id == undefined) {
          error.push("Satu Sehat ID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Organization Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          code: kode,
          name: name,
          phone: phone,
          email: email,
          url: url,
          address_uuid: address_uuid,
          status: status,
          part_of: part_of,
          part_of_name: part_of_name,
          satu_sehat_id: satu_sehat_id,
        });
      }
      // }

      if (error.length > 0) {
        return {
          success: false,
          message: "Import data gagal",
          total_error: error.length,
          errors: error,
        };
      }
    } catch (error) {
      throw new Error(`DatabaseException: ${error.message}`);
    }

    let dataValidZod = [];

    for (let i = 0; i < dataValid.length; i++) {
      const validationResult = ZodValidator.validate(
        OrganizationValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await OrganizationRepository.addOrganization(dataValidZod[i]);
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse("Data berhasil diimport!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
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

    const result = await PenjaminRepository.findPenjaminById(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }
    await OrganizationRepository.deleteOrganization(result);
    return successResponse(messageSuccessDelete);
  }
}
