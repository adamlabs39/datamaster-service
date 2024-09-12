import PractitionerValidation from "../validations/practitioner-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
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
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import ConflictException from "../errors/conflict-exception.js";
import PegawaiRepository from "../repositories/pegawai-repository.js";
import NotFoundException from "../errors/notfound-exception.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";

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

    console.log(validatedData);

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

  static async getAllPractitioner(page, pageSize) {
    const result = await PractitionerRepository.getAllPractitioner(
      page,
      pageSize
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

  // Import all Practitioner
  static async importPractitioner(filePath) {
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
        const Practitioner_uuid = data[0].data[i][1];
        const code_bpjs = data[0].data[i][2];
        const code_antrian = data[0].data[i][3];
        const name = data[0].data[i][4];
        const title = data[0].data[i][5];
        const sip = data[0].data[i][6];
        const str = data[0].data[i][7];
        const lokasi_uuid = data[0].data[i][8];
        const satu_sehat_id = data[0].data[i][9];
        const NIK = data[0].data[i][10];
        const tanggal_lahir = data[0].data[i][11];
        const gender = data[0].data[i][12];
        const status = data[0].data[i][13];

        // validate data
        if (!Practitioner_uuid || Practitioner_uuid == undefined) {
          error.push("Practitioner UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!code_bpjs || code_bpjs == undefined) {
          error.push("Kode BPJS Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!code_antrian || code_antrian == undefined) {
          error.push("Kode Antrian Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Practitioner Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!sip || sip == undefined) {
          error.push("SIP Practitioner Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!str || str == undefined) {
          error.push("SIP Practitioner Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!lokasi_uuid || lokasi_uuid == undefined) {
          error.push("Lokasi UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!satu_sehat_id || satu_sehat_id == undefined) {
          error.push("Satu Sehat Id Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!NIK || NIK == undefined) {
          error.push("NIK Practitioner Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!tanggal_lahir || tanggal_lahir == undefined) {
          error.push(
            "Tanggal Lahir Practitioner Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (!gender || gender == undefined) {
          error.push("Gender Practitioner Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Practitioner Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          Practitioner_uuid: Practitioner_uuid,
          code_bpjs: code_bpjs,
          code_antrian: code_antrian,
          name: name,
          sip: String(sip),
          str: str,
          lokasi_uuid: lokasi_uuid,
          tanggal_lahir: tanggal_lahir,
          satu_sehat_id: satu_sehat_id,
          nik: String(NIK),
          gender: gender,
          status: status,
          title: title,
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
        PractitionerValidation.CREATE,
        dataValid[i]
      );

      dataValidZod.push(validationResult);
    }

    try {
      let messageInsert = [];
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await PractitionerRepository.addPractitioner(dataValidZod[i]);
        messageInsert.push(
          "Practitioner Baris " + (i + 1) + " Berhasil Diimport"
        );
      }

      // Mengembalikan respons dengan informasi sukses dan error
      return successResponse(messageInsert);
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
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

  static async searchPractitioner(query, page, pageSize) {
    try {
      const result = await PractitionerRepository.searchPractitioner(
        query,
        page,
        pageSize
      );

      return successResponse(messageSuccessShow, result.practitionerList, {
        page: result.paginationInfo.currentPage,
        page_size: result.paginationInfo.limit,
        total: result.totalItems,
      });
    } catch (error) {
      throw new DatabaseException(error.message, error.statusCode);
    }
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
