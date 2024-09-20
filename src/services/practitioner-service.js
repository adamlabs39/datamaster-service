import PractitionerValidation from "../validations/practitioner-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import SatuSehatId from "../helpers/axios-instance.js";
import PractitionerRepository from "../repositories/practitioner-repository.js";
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
  messageSuccessImport,
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import ConflictException from "../errors/conflict-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import Result from "../response/result.js";
import { ZodError } from "zod";

export default class PractitionerService {
  static async createPractitioner(data) {
    const {
      name,
      code_bpjs,
      is_doctor,
      status,
      str,
      sip,
      pegawai_uuid,
      code_antrian_dokter,
    } = data;

    // Validasi dan konversi tipe data
    const validatedData = {
      name,
      code_bpjs,
      is_doctor: is_doctor === "true",
      status: status === "true",
      str,
      sip,
      pegawai_uuid,
      code_antrian_dokter,
    };

    const validationResult = ZodValidator.validate(
      PractitionerValidation.CREATE,
      validatedData
    );

    if (validationResult.errors) {
      throw new ValidationException({
        message: messageErrorSave,
        errors: validationResult.errors,
      });
    }

    const existingCodePractitioner =
      await PractitionerRepository.findPractitionerByCodeBpjs(data.code_bpjs);

    if (existingCodePractitioner) {
      throw new ConflictException();
    }

    // const pegawai = PegawaiRepository.findPegawaiById(data.pegawai_uuid);
    // if (!pegawai) {
    //   throw new NotFoundException(messageErrorSave, messageErrorDataNotFound);
    // }

    // const satu_sehat_id = await SatuSehatId.getSatuSehatIdByNik(pegawai.nik);
    await PractitionerRepository.addPractitioner({
      ...data,
      satu_sehat_id: null,
    });
    return successResponse(messageSuccessSave);
  }

  static async updatePractitioner(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      PractitionerValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({
        message: messageErrorSave,
        errors: validationResult.errors,
      });
    }

    const existingPractitioner =
      await PractitionerRepository.findPractitionerById(uuid);
    if (!existingPractitioner) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code_bpjs) {
      if (data.code_bpjs != existingPractitioner.code_bpjs) {
        const existingCodeBpjsPractitioner =
          await PractitionerRepository.findPractitionerByCodeBpjs(
            data.code_bpjs
          );
        if (existingCodeBpjsPractitioner) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }
    await PractitionerRepository.updatePractitioner(existingPractitioner, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllPractitioner(name, page, pageSize) {
    const result = await PractitionerRepository.getAllPractitioner(
      name,
      parseInt(page) || 1,
      parseInt(pageSize) || 10
    );
    return successResponse(messageSuccessShow, result.practitionerList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async exportPractitioner() {
    const result = await PractitionerRepository.exportPractitioner();
    return successResponse(messageSuccessExport, result);
  }

  static async importPractitioner(faskesUuid, filePath) {
    let mError = [];
    let total_import = 0;
    let success = 0;
    let failed = 0;

    const fileBuffer = await fs.readFile(filePath);

    const data = xlsx.parse(fileBuffer);
    total_import = data[0].data.length - 1;

    for (let i = 1; i < data[0].data.length; i++) {
      const no = data[0].data[i][0];
      const pegawaiUuid = data[0].data[i][1];
      const sip = data[0].data[i][2];
      const str = data[0].data[i][3];
      const codeBpjs = data[0].data[i][4];
      const SatuSehatId = data[0].data[i][5];
      const fileSign = data[0].data[i][6];
      const isDoctor = data[0].data[i][7];
      const codeAntrianDokter = data[0].data[i][8];
      const status = data[0].data[i][9];

      try {
        const validationResult = ZodValidator.validate(
          PractitionerValidation.CREATE,
          {
            pegawai_uuid: pegawaiUuid,
            sip: String(sip),
            str: String(str),
            code_bpjs: String(codeBpjs),
            satu_sehat_id: SatuSehatId,
            file_sign: fileSign,
            is_doctor: isDoctor,
            code_antrian_dokter: codeAntrianDokter,
            status: status != undefined ? status : true,
          }
        );

        await PractitionerRepository.addPractitioner({
          faskes_uuid: faskesUuid,
          ...validationResult,
        });

        success++;
      } catch (e) {
        if (e instanceof ZodError) {
          e.errors.forEach((err) => {
            mError.push({
              row: no,
              field: err.path.join("."),
              message: err.message,
            });
          });
        } else {
          e.errors.forEach((err) => {
            mError.push({
              row: no,
              field: err.path ?? "Unknown",
              message: err.message ?? messageErrorSave,
            });
          });
        }
        failed++;
      }
    }

    return Result.responseMessagePayload(messageSuccessImport, {
      total_import: total_import,
      success: success,
      failed: failed,
      errors: mError,
    });
  }

  static async getAllPractitionerAktif() {
    const result = await PractitionerRepository.getAllPractitionerAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getPractitionerById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }
    const practitioner = await PractitionerRepository.findPractitionerById(
      uuid
    );
    return successResponse(messageSuccessShow, practitioner);
  }

  static async deletePractitioner(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorDelete);
    }

    const existingPractitioner =
      await PractitionerRepository.findPractitionerById(uuid);
    if (!existingPractitioner) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await PractitionerRepository.deletePractitioner(existingPractitioner);
    return successResponse(messageSuccessDelete);
  }
}
