import KategoriRuanganRepository from "../repositories/kategori_ruangan-repository.js";
import KategoriRuanganValidation from "../validations/kategori_ruangan-validation.js";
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

export default class KategoriRuanganService {
  static async createKategoriRuangan(data) {
    const validationResult = ZodValidator.validate(
      KategoriRuanganValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeKR =
      await KategoriRuanganRepository.findKategoriRuanganByCode(data.code);

    if (existingCodeKR) {
      ConflictException();
    }

    await KategoriRuanganRepository.addKategoriRuangan(data);
    return successResponse(messageSuccessSave);
  }

  static async updateKategoriRuangan(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      KategoriRuanganValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingKR = await KategoriRuanganRepository.findKategoriRuanganById(
      uuid
    );
    if (!existingKR) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingKR.code) {
        const existingCodeKR =
          await KategoriRuanganRepository.findKategoriRuanganByCode(data.code);
        if (existingCodeKR) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await KategoriRuanganRepository.updateKategoriRuangan(existingKR, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllKategoriRuanganByUuids(uuids) {
    const result = await KategoriRuanganRepository.getAllKategoriRuanganByUuids(
      uuids
    );
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getAllKategoriRuangan(page, pageSize) {
    const result = await KategoriRuanganRepository.getAllKategoriRuangan(
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.kategoriRuanganList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllKategoriRuanganAktif() {
    const result = await KategoriRuanganRepository.getAllKategoriRuanganAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async exportKategoriRuangan() {
    const result = await KategoriRuanganRepository.exportKategoriRuangan();
    return successResponse(messageSuccessExport, result);
  }

  // Import all KategoriRuangan
  static async importKategoriRuangan(filePath) {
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
        // no	faskes_uuid	code	name	description	phone	email	url	status_operasional	satu_sehat_id	organization_uuid	location_type	class_code	class_name	part_of_name	part_of	status

        const no = data[0].data[i][0];
        const faskes_uuid = data[0].data[i][1];
        const kode = data[0].data[i][2];
        const name = data[0].data[i][3];
        const status = data[0].data[i][4];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kode || kode == undefined) {
          error.push(
            "Kode Kategori Ruangan Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (!name || name == undefined) {
          error.push(
            "Name Kategori Ruangan UUID Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (status == undefined) {
          error.push(
            "Status Kategori Ruangan Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          code: kode,
          name: name,
          status: status,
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
        KategoriRuanganValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      let statusImport = [];

      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await KategoriRuanganRepository.addKategoriRuangan(dataValidZod[i]);
        statusImport.push(
          "Data baris ke-" + (i + 1) + " berhasil ditambahkan."
        );
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse(statusImport);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async getKategoriRuanganById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow, messageErrorUuidNotValid);
    }

    const existingKR = await KategoriRuanganRepository.findKategoriRuanganById(
      uuid
    );

    if (!existingKR) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }
    return successResponse(messageSuccessShow, kategoriRuangan);
  }

  static async searchKategoriRuangan(query, page, pageSize) {
    const result = await KategoriRuanganRepository.searchKategoriRuangan(
      query,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.kategoriRuanganList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async deleteKategoriRuangan(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingKR = await KategoriRuanganRepository.findKategoriRuanganById(
      uuid
    );
    if (!existingKR) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await KategoriRuanganRepository.deleteKategoriRuangan(existingKR);
    return successResponse(messageSuccessDelete);
  }
}
