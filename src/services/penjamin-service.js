import PenjaminRepository from "../repositories/penjamin-repository.js";
import PenjaminValidation from "../validations/penjamin-validation.js";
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
  messageErrorSave,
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

export default class PenjaminService {
  static async createPenjamin(data) {
    const validationResult = ZodValidator.validate(
      PenjaminValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({
        message: messageErrorSave,
        errors: validationResult.errors,
      });
    }

    const existingCodePenjamin = await PenjaminRepository.findPenjaminByCode(
      data.code
    );

    if (existingCodePenjamin) {
      throw new ConflictException();
    }

    await PenjaminRepository.addPenjamin(data);
    return successResponse(messageSuccessSave);
  }

  static async updatePenjamin(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit);
    }

    const validationResult = ZodValidator.validate(
      PenjaminValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({
        message: messageErrorSave,
        errors: validationResult.errors,
      });
    }

    const existingPenjamin = await PenjaminRepository.findPenjaminById(uuid);
    if (!existingPenjamin) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingPenjamin.code) {
        const existingCodePenjamin =
          await PenjaminRepository.findPenjaminByCode(data.code);
        if (existingCodePenjamin) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await PenjaminRepository.updatePenjamin(existingPenjamin, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllPenjaminByUuids(allPenjaminUuids) {
    const result = await PenjaminRepository.getAllPenjaminByUuids(
      allPenjaminUuids
    );
    // console.log(allPenjaminUuids);
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async getAllPenjamin(page, pageSize) {
    const result = await PenjaminRepository.getAllPenjamin(page, pageSize);
    return successResponse(messageSuccessShow, result.penjaminList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllPenjaminAktif() {
    const result = await PenjaminRepository.getAllPenjaminAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getPenjaminById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const result = await PenjaminRepository.findPenjaminById(uuid);
    if (!result) {
      throw new NotFoundException(messageErrorShow);
    }
    return successResponse(messageSuccessShow, result);
  }

  static async getAllPenjaminAktif() {
    const penjaminList = await PenjaminRepository.getAllPenjaminAktif();
    return successResponse(messageSuccessShow, penjaminList);
  }

  static async searchPenjamin(query, page, pageSize) {
    const result = await PenjaminRepository.searchPenjamin(
      query,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.penjaminList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async exportPenjamin() {
    const result = await PenjaminRepository.exportPenjamin();
    return successResponse(messageSuccessExport, result);
  }

  // Import all Penjamin
  static async importPenjamin(filePath) {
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
        // no	Penjamin_uuid	code	name	description	phone	email	url	status_operasional	satu_sehat_id	organization_uuid	location_type	class_code	class_name	part_of_name	part_of	status

        const no = data[0].data[i][0];
        const Penjamin_uuid = data[0].data[i][1];
        const kode = data[0].data[i][2];
        const name = data[0].data[i][3];
        let phone = data[0].data[i][4];
        const address = data[0].data[i][5];
        const status = data[0].data[i][6];

        // validate data
        if (!Penjamin_uuid || Penjamin_uuid == undefined) {
          error.push("Penjamin UUID Pada Baris " + (no + 1) + " Kosong ");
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
        if (status == undefined) {
          error.push("Status Lokasi Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        // convert number to string
        if (phone) {
          phone = String(phone);
        }

        dataValid.push({
          Penjamin_uuid: Penjamin_uuid,
          code: kode,
          name: name,
          phone: phone,
          address: address,
          status: status,
        });
      }
      // }

      if (error.length > 0) {
        return {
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
        PenjaminValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await PenjaminRepository.addPenjamin(dataValidZod[i]);
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse("Data berhasil diimport!");
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
  }

  static async deletePenjamin(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const dataPenjamin = await PenjaminRepository.findPenjaminById(uuid);
    if (!dataPenjamin) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }
    await PenjaminRepository.deletePenjamin(dataPenjamin);
    return successResponse(messageSuccessDelete);
  }
}
