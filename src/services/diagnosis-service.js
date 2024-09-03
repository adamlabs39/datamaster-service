import ValidationException from "../errors/validation-exception.js";
import DiagnosisRepository from "../repositories/diagnosis-repository.js";
import DiagnosisValidation from "../validations/diagnosis-validation.js";
import ZodValidator from "../validations/validator.js";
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
  messageSuccessEdit,
  messageSuccessExport,
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class DiagnosisService {
  static async createDiagnosis(data) {
    const validationResult = ZodValidator.validate(
      DiagnosisValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeDiagnosis = await DiagnosisRepository.findDiagnosisByCode(
      data.code
    );

    if (existingCodeDiagnosis) {
      throw new ConflictException();
    }

    await DiagnosisRepository.addDiagnosis(data);
    return successResponse(messageSuccessSave);
  }

  static async updateDiagnosis(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      DiagnosisValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingDiagnosis = await DiagnosisRepository.findDiagnosisById(uuid);
    if (!existingDiagnosis) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingDiagnosis.code) {
        const existingCodeDiagnosis =
          await DiagnosisRepository.findDiagnosisByCode(data.code);
        if (existingCodeDiagnosis) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await DiagnosisRepository.updateDiagnosis(existingDiagnosis, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllDiagnosis(page, pageSize) {
    const result = await DiagnosisRepository.getAllDiagnosis(page, pageSize);
    return successResponse(messageSuccessShow, result.diagnosisList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllDiagnosisAktif() {
    const result = await DiagnosisRepository.getAllDiagnosisAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async exportDiagnosis() {
    const result = await DiagnosisRepository.exportDiagnosis();
    return successResponse(messageSuccessExport, result);
  }

  static async importDiagnosis(filePath) {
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
          error.push("Kode Diagnosis Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Diagnosis UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Diagnosis Pada Baris " + (no + 1) + " Kosong ");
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
        DiagnosisValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      let statusImport = [];

      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await DiagnosisRepository.addDiagnosis(dataValidZod[i]);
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

  static async getDiagnosisById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }
    const diagnosis = await DiagnosisRepository.findDiagnosisById(uuid);

    if (!diagnosis) {
      throw new NotFoundException(messageErrorEdit, messageErrorUuidNotValid);
    }
    return successResponse(messageSuccessShow, diagnosis);
  }

  static async searchDiagnosis(query, page, pageSize) {
    const result = await DiagnosisRepository.searchDiagnosis(
      query,
      page,
      pageSize
    );
    return successResponse(messageSuccessShow, result.diagnosisList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async deleteDiagnosis(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorDelete);
    }

    const existingDiagnosis = await DiagnosisRepository.findDiagnosisById(uuid);
    if (!existingDiagnosis) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await DiagnosisRepository.deleteDiagnosis(existingDiagnosis);
    return successResponse(messageErrorDelete);
  }
}
