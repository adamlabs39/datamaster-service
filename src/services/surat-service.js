import SuratRepository from "../repositories/surat-repository.js";
import SuratValidation from "../validations/surat-validation.js";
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

export default class SuratService {
  static async createSurat(data) {
    const validationResult = ZodValidator.validate(
      SuratValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeSurat = await SuratRepository.findSuratByCode(data.code);
    if (existingCodeSurat) {
      throw new ConflictException();
    }

    await SuratRepository.addSurat(data);
    return successResponse(messageSuccessSave);
  }

  static async updateSurat(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      SuratValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingSurat = await SuratRepository.findSuratById(uuid);
    if (!existingSurat) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingSurat.code) {
        const existingCodeSurat = await SuratRepository.findSuratByCode(
          data.code
        );
        if (existingCodeSurat) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await SuratRepository.updateSurat(existingSurat, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllSurat(page, pageSize) {
    const result = await SuratRepository.getAllSurat(page, pageSize);
    return successResponse(messageSuccessShow, result.suratList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllSuratAktif() {
    const result = await SuratRepository.getAllSuratAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async exportSurat() {
    const result = await SuratRepository.exportSurat();
    return successResponse(messageSuccessExport, result);
  }

  // Import all Surat
  static async importSurat(filePath) {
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
        const kategori_surat = data[0].data[i][4];
        const isi_surat = data[0].data[i][5];
        const organization_uuid = data[0].data[i][6];
        const status = data[0].data[i][7];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kode || kode == undefined) {
          error.push("Kode Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kategori_surat || kategori_surat == undefined) {
          error.push("Kategori Surat Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!isi_surat || isi_surat == undefined) {
          error.push("Isi Surat Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!organization_uuid || organization_uuid == undefined) {
          error.push("Organization UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Lokasi Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          code: kode,
          name: name,
          kategori_surat: kategori_surat,
          isi_surat: isi_surat,
          organization_uuid: organization_uuid,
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
        SuratValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await SuratRepository.addSurat(dataValidZod[i]);
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse("Data berhasil diimport!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async getSuratById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const existingSurat = await SuratRepository.findSuratById(uuid);
    if (!existingSurat) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    const surat = await SuratRepository.findSurat(uuid);
    return successResponse(messageSuccessShow, surat);
  }

  static async searchSurat(query, page, pageSize) {
    const result = await SuratRepository.searchSurat(query, page, pageSize);
    return successResponse(messageSuccessShow, result.suratList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async deleteSurat(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingSurat = await SuratRepository.findSuratById(uuid);
    if (!existingSurat) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await SuratRepository.deleteSurat(uuid);
    return successResponse(messageSuccessDelete);
  }
}
