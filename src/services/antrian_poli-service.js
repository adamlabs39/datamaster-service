import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import AntrianPoliValidation from "../validations/antrian_poli-validation.js";
import AntrianPoliRepository from "../repositories/antrian_poli-repository.js";
import {
  messageErrorConflict,
  messageErrorDataNotFound,
  messageErrorDelete,
  messageErrorEdit,
  messageErrorIdNotFound,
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

export default class AntrianPoliService {
  static async createAntrianPoli(data) {
    const validationResult = ZodValidator.validate(
      AntrianPoliValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({
        errors: validationResult.errors,
      });
    }

    const codeAntrianPoli = AntrianPoliRepository.findAntrianPoliByCode(
      data.code_antrian_poli
    );
    const codeAntrianDokter = AntrianPoliRepository.findAntrianPoliByCodeDokter(
      data.code_antrian_dokter
    );

    if (codeAntrianPoli || codeAntrianDokter) {
      throw new ConflictException();
    }

    await AntrianPoliRepository.addAntrianPoli(data);
    return successResponse(messageSuccessSave);
  }

  static async updateAntrianPoli(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }
    const validationResult = ZodValidator.validate(
      AntrianPoliValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingAntrianPoli = await AntrianPoliRepository.findAntrianPoliById(
      uuid
    );

    if (!existingAntrianPoli) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code_antrian_poli) {
      if (data.code_antrian_poli != existingAntrianPoli.code_antrian_poli) {
        const codeAntrianPoli =
          await AntrianPoliRepository.findAntrianPoliByCode(
            data.code_antrian_poli
          );
        if (codeAntrianPoli) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    if (data.code_antrian_dokter) {
      if (data.code_antrian_dokter != existingAntrianPoli.code_antrian_dokter) {
        const codeAntrianPoli =
          await AntrianPoliRepository.findAntrianPoliByCodeDokter(
            data.code_antrian_dokter
          );
        if (codeAntrianPoli) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await AntrianPoliRepository.updateAntrianPoli(existingAntrianPoli, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllAntrianPoli(page, pageSize) {
    const pages = Number(page) || 1;
    const limit = Number(pageSize) || 10;

    const result = await AntrianPoliRepository.getAllAntrianPoli(pages, limit);
    return successResponse(messageSuccessShow, result.AntrianPoliList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllAntrianPoliAktif() {
    const result = await AntrianPoliRepository.getAllAntrianPoliAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getAntrianPoliById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow, messageErrorUuidNotValid);
    }

    const result = await AntrianPoliRepository.findAntrianPoliById(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorDelete, messageErrorIdNotFound);
    }

    return successResponse(messageSuccessShow, result);
  }

  static async exportAntrianPoli() {
    const result = await AntrianPoliRepository.exportAntrianPoli();
    return successResponse(messageSuccessExport, result);
  }

  static async importAntrianPoli(filePath) {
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
        const lokasi_uuid = data[0].data[i][2];
        const dokter_uuid = data[0].data[i][3];
        const kuota_jkn = data[0].data[i][4];
        const kuota_non_jkn = data[0].data[i][5];
        const time_pelayanan = data[0].data[i][6];
        const durasi_pelayanan = data[0].data[i][7];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!lokasi_uuid || lokasi_uuid == undefined) {
          error.push("Lokasi UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!dokter_uuid || dokter_uuid == undefined) {
          error.push("Dokter UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kuota_jkn || kuota_jkn == undefined) {
          error.push("Kuota JKN Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kuota_non_jkn || kuota_non_jkn == undefined) {
          error.push("Kuota Non JKN Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!time_pelayanan || time_pelayanan == undefined) {
          error.push("Time Pelayanan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!durasi_pelayanan || durasi_pelayanan == undefined) {
          error.push("Durasi Pelayanan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          lokasi_uuid: lokasi_uuid,
          dokter_uuid: dokter_uuid,
          kuota_jkn: kuota_jkn,
          kuota_non_jkn: kuota_non_jkn,
          time_pelayanan: time_pelayanan,
          durasi_pelayanan: durasi_pelayanan,
        });
      }
      // }

      if (error.length > 0) {
        return {
          // success: false,
          message: "Data gagal diimport!",
          // total_error: error.length,
          errors: error,
        };
      }
    } catch (error) {
      throw new Error(`DatabaseException: ${error.message}`);
    }

    let dataValidZod = [];

    for (let i = 0; i < dataValid.length; i++) {
      const validationResult = ZodValidator.validate(
        AntrianPoliValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await AntrianPoliRepository.addAntrianPoli(dataValidZod[i]);
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse("Data berhasil diimport");
    } catch (error) {
      // console.log(error);
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async searchAntrianPoli(query, page, pageSize) {
    try {
      const pages = Number(page) || 1;
      const limit = Number(pageSize) || 10;
      const result = await AntrianPoliRepository.searchAntrianPoli(
        query,
        pages,
        limit
      );

      return successResponse(messageSuccessShow, result.antrianPoliList, {
        page: result.paginationInfo.currentPage,
        page_size: result.paginationInfo.limit,
        total: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async deleteAntrianPoli(uuid) {
    const existingAntrianPoli = await AntrianPoliRepository.findAntrianPoliById(
      uuid
    );

    if (!existingAntrianPoli) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await AntrianPoliRepository.deleteAntrianPoli(existingAntrianPoli);
    return successResponse(messageSuccessDelete);
  }
}
