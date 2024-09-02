import LOINCRepository from "../repositories/loinc-repository.js";
import LOINCValidation from "../validations/loinc-validation.js";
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

export default class LOINCService {
  static async createLOINC(data) {
    const validationResult = ZodValidator.validate(
      LOINCValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeLoinc = await LOINCRepository.findLOINCByCode(data.code);

    if (existingCodeLoinc) {
      throw new ConflictException();
    }

    await LOINCRepository.addLOINC(data);
    return successResponse(messageSuccessSave);
  }

  static async updateLOINC(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }
    const validationResult = ZodValidator.validate(
      LOINCValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingLoinc = await LOINCRepository.findLOINCById(uuid);
    if (!existingLoinc) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingLoinc.code) {
        const existingCodeLoinc = await LOINCRepository.findLOINCByCode(
          data.code
        );
        if (existingCodeLoinc) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await LOINCRepository.updateLOINC(existingLoinc, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllLOINC(page, pageSize) {
    const result = await LOINCRepository.getAllLOINC(page, pageSize);
    return successResponse(messageSuccessShow, result.loincList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async exportLOINC() {
    const result = await LOINCRepository.exportLOINC();
    return successResponse(messageSuccessExport, result);
  }

  // Import all LOINC
  static async importLOINC(filePath) {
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
        const kode = data[0].data[i][1];
        const name = data[0].data[i][2];
        const status = data[0].data[i][3];

        // validate data
        if (!kode || kode == undefined) {
          error.push("Kode LOINC Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name LOINC Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status LOINC Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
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
        LOINCValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      let statusImport = [];

      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        const result = await LOINCRepository.addLOINC(dataValidZod[i]);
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

  static async getAllLOINCAktif() {
    const result = await LOINCRepository.getAllLOINCAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getLOINCById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const loinc = await LOINCRepository.findLOINCById(uuid);
    if (!loinc) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, loinc);
  }

  static async searchLOINC(query, page, pageSize) {
    const result = await LOINCRepository.searchLOINC(query, page, pageSize);
    return successResponse(messageSuccessShow, result.loincList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async deleteLOINC(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const loinc = await LOINCRepository.findLOINCById(uuid);
    if (!loinc) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await LOINCRepository.deleteLOINC(loinc);
    return successResponse(messageSuccessDelete);
  }
}
