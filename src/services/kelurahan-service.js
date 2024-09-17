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
  messageSuccessDelete,
  messageSuccessEdit,
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import ConflictException from "../errors/conflict-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import KelurahanValidation from "../validations/kelurahan-validation.js";
import KelurahanRepository from "../repositories/kelurahan-repository.js";

export default class KelurahanService {
  static async createKelurahan(data) {
    const validationResult = ZodValidator.validate(
      KelurahanValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeKelurahan = await KelurahanRepository.findKelurahanByCode(
      data.code
    );
    if (existingCodeKelurahan) {
      throw new ConflictException();
    }

    await KelurahanRepository.addKelurahan(data);
    return successResponse(messageSuccessSave);
  }

  static async updateKelurahan(id, data) {
    const validationResult = ZodValidator.validate(
      KelurahanValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingKelurahan = await KelurahanRepository.findKelurahanById(id);
    if (!existingKelurahan) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingKelurahan.code) {
        const existingCodeKelurahan =
          await KelurahanRepository.findKelurahanByCode(data.code);
        if (existingCodeKelurahan) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await KelurahanRepository.updateKelurahan(existingKelurahan, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllKelurahan(name, page, pageSize) {
    const result = await KelurahanRepository.getAllKelurahan(
      name,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.kelurahanList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllKelurahanByKecamatnCode(kecamatanCode) {
    const result = await KelurahanRepository.getKelurahanByKecamatanCode(
      kecamatanCode
    );
    return successResponse(messageSuccessShow, result);
  }

  // Import all Kelurahan
  static async importKelurahan(filePath) {
    let dataValid = [];
    let error = [];

    try {
      const fileBuffer = await fs.readFile(filePath);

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
        const no_room = data[0].data[i][4];
        const kategoriKelurahan_uuid = data[0].data[i][5];
        const kelasKelurahan = data[0].data[i][6];
        const status = data[0].data[i][7];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kode || kode == undefined) {
          error.push("Kode Kelurahan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Kelurahan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!no_room || no_room == undefined) {
          error.push("No Room Kelurahan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kategoriKelurahan_uuid || kategoriKelurahan_uuid == undefined) {
          error.push(
            "Kategori Kelurahan UUID Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (!kelasKelurahan || kelasKelurahan == undefined) {
          error.push("Kelas Kelurahan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Kelurahan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          code: kode,
          name: name,
          no_room: no_room,
          kategoriKelurahan_uuid: kategoriKelurahan_uuid,
          kelasKelurahan: kelasKelurahan, // kelas 1, kelas 2, kelas 3, VIP, VVIP
          status: status,
        });
      }
      // }

      if (error.length > 0) {
        return {
          success: false,
          message: "Import data gagal",
          totalError: error.length,
          errors: error,
        };
      }
    } catch (error) {
      throw new Error(`DatabaseException: ${error.message}`);
    }

    let dataValidZod = [];

    for (let i = 0; i < dataValid.length; i++) {
      const validationResult = ZodValidator.validate(
        KelurahanValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await KelurahanRepository.addKelurahan(dataValidZod[i]);
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse("Data berhasil di import");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async getKelurahanById(id) {
    const existingKelurahan = await KelurahanRepository.findKelurahanById(id);
    if (!existingKelurahan) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, existingKelurahan);
  }

  static async deleteKelurahan(id) {
    const existingKelurahan = await KelurahanRepository.findKelurahanById(id);
    if (!existingKelurahan) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await KelurahanRepository.deleteKelurahan(existingKelurahan);
    return successResponse(messageSuccessDelete);
  }
}
