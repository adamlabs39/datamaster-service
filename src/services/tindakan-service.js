import TindakanRepository from "../repositories/tindakan-repository.js";
import TindakanValidation from "../validations/tindakan-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import ConflictException from "../errors/conflict-exception.js";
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
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import Utils from "../helpers/utils.js";

export default class TindakanService {
  static async createTindakan(data) {
    const validationResult = ZodValidator.validate(
      TindakanValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeTindakan = await TindakanRepository.findTindakanByCode(
      data.code
    );

    if (existingCodeTindakan) {
      throw new ConflictException();
    }

    await TindakanRepository.addTindakan(data);
    return successResponse("Data berhasil disimpan");
  }

  static async updateTindakan(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      TindakanValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingTindakan = await TindakanRepository.findTindakanById(uuid);
    if (!existingTindakan) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingTindakan.code) {
        const existingCodeTindakan =
          await TindakanRepository.findTindakanByCode(data.code);
        if (existingCodeTindakan) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await TindakanRepository.updateTindakan(existingTindakan, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllTindakanByUuids(uuids) {
    const result = await TindakanRepository.getAllTindakanByUuids(uuids);
    return Utils.convertSequelizeResultToSnakeCase(result);
  }

  static async exportTindakan() {
    const result = await TindakanRepository.exportTindakan();
    return successResponse(messageSuccessExport, result);
  }

  // Import all Tindakan
  static async importTindakan(filePath) {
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
        const SNOMED_uuid = data[0].data[i][4];
        const ICD9_uuid = data[0].data[i][5];
        const status = data[0].data[i][6];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!kode || kode == undefined) {
          error.push("Kode Tindakan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Tindakan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Tindakan Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          code: kode,
          name: name,
          snomed_uuid: SNOMED_uuid,
          icd9_uuid: ICD9_uuid,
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
        TindakanValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      let statusImport = [];

      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        const result = await TindakanRepository.addTindakan(dataValidZod[i]);
        if (!result) {
          continue;
        }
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

  static async getAllTindakan(page, pageSize) {
    const result = await TindakanRepository.getAllTindakan(page, pageSize);
    return successResponse(messageSuccessShow, result.tindakanList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllTindakanAktif() {
    const result = await TindakanRepository.getAllTindakanAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getTindakanById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const existingTindakan = await TindakanRepository.findTindakanById(uuid);
    if (!existingTindakan) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, existingTindakan);
  }

  static async searchTindakan(query, page, pageSize) {
    const result = await TindakanRepository.searchTindakan(
      query,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.tindakanList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async deleteTindakan(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingTindakan = await TindakanRepository.findTindakanById(uuid);
    if (!existingTindakan) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await TindakanRepository.deleteTindakan(existingTindakan);
    return successResponse(messageSuccessDelete);
  }
}
