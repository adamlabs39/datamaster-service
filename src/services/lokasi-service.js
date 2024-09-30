import LokasiRepository from "../repositories/lokasi-repository.js";
import LokasiValidation from "../validations/lokasi-validation.js";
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

export default class LokasiService {
  static async createLokasi(data) {
    const validationResult = ZodValidator.validate(
      LokasiValidation.CREATE,
      data
    );
    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCode = await LokasiRepository.findLokasiByCode(data.code);

    console.log(existingCode);
    if (existingCode) {
      throw new ConflictException();
    }

    await LokasiRepository.addLokasi({ ...data, satu_sehat_id: null });
    return successResponse(messageSuccessSave);
  }

  static async updateLokasi(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      LokasiValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingLokasi = await LokasiRepository.findLokasiByUuid(uuid);
    if (!existingLokasi) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingLokasi.code) {
        const existingCode = LokasiRepository.findLokasiByCode(data.code);
        if (existingCode) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    if (data.code_antrian_poli) {
      if (data.code_antrian_poli != existingLokasi.code_antrian_poli) {
        const existingCodeAntrianPoli =
          LokasiRepository.findLokasiByCodeAntrianPoli(data.code_antrian_poli);
        if (existingCodeAntrianPoli) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await LokasiRepository.updateLokasi(existingLokasi, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllLokasi(name, page, pageSize) {
    const result = await LokasiRepository.getAllLokasi(name, page, pageSize);
    return successResponse(messageSuccessShow, result.lokasiList, {
      page: result.paginationInfo.totalPages,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllLokasiAktif() {
    try {
      const result = await LokasiRepository.getAllLokasiAktif();
      return successResponse(messageSuccessShow, result);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async getLokasiById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }
    const result = await LokasiRepository.findLokasiByUuid(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }
    return successResponse(messageSuccessShow, result);
  }

  static async getLokasiNameByUuids(uuids) {
    const result = await LokasiRepository.getAllLokasiByUuids(uuids);
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getLokasiByName(name) {
    const result = await LokasiRepository.getLokasiByName(name);
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  // Export all Lokasi
  static async exportLokasi() {
    const result = await LokasiRepository.exportLokasi();
    return successResponse(messageSuccessExport, result);
  }

  static async importLokasi(filePath) {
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
        const description = String(data[0].data[i][4]);
        const phone = data[0].data[i][5];
        const email = data[0].data[i][6];
        const url = data[0].data[i][7];
        const status_operasional = data[0].data[i][8];
        const satu_sehat_id = data[0].data[i][9];
        const organization_uuid = data[0].data[i][10];
        const location_type = data[0].data[i][11];
        const class_code = data[0].data[i][12];
        const class_name = data[0].data[i][13];
        const part_of_name = data[0].data[i][14];
        const part_of = data[0].data[i][15];
        const status = data[0].data[i][16];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kode || kode == undefined) {
          error.push("Kode Lokasi Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Lokasi UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!description || description == undefined) {
          error.push(
            "Description Lokasi UUID Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (!phone || phone == undefined) {
          error.push("Phone Lokasi Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        if (!organization_uuid || organization_uuid == undefined) {
          error.push("Organization Uuid Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!satu_sehat_id || satu_sehat_id == undefined) {
          error.push("Satu Sehat ID Pada Baris " + (no + 1) + " Kosong ");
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
          description: description,
          phone: String(phone),
          satu_sehat_id: satu_sehat_id,
          organization_uuid: organization_uuid,
          status: status,
          email: email,
          url: url,
          status_operasioal: status_operasional,
          location_type: location_type,
          class_code: class_code,
          class_name: class_name,
          part_of_name: part_of_name,
          part_of: part_of,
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
        LokasiValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    // console.log(dataValidZod);
    try {
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await LokasiRepository.addLokasi(dataValidZod[i]);
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse("Data berhasil diimport!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  // Delete a Lokasi by UUID
  static async deleteLokasi(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }
    const result = await LokasiRepository.findLokasiByUuid(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }
    await LokasiRepository.deleteLokasi(result);
    return successResponse(messageSuccessDelete);
  }
}
