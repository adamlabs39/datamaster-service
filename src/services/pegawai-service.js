import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import DatabaseException from "../errors/database-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import { parseData } from "../helpers/date-parsing.js";
import SatuSehatId from "../helpers/axios-instance.js";
import PegawaiRepository from "../repositories/pegawai-repository.js";
import PegawaiValidation from "../validations/pegawai-validation.js";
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
import Utils from "../helpers/utils.js";
import NotFoundException from "../errors/notfound-exception.js";
import BadRequestException from "../errors/bad_request-exception.js";
import ConflictException from "../errors/conflict-exception.js";

export default class PegawaiService {
  static async createPegawai(data) {
    const resultParsing = parseData(data);
    const validationResult = ZodValidator.validate(
      PegawaiValidation.CREATE,
      resultParsing
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingNikPegawai = await PegawaiRepository.findPegawaiByNIK(
      data.nik
    );

    if (existingNikPegawai) {
      throw new ConflictException();
    }

    const satu_sehat_id = await SatuSehatId.getSatuSehatIdByNik(data.nik);
    await PegawaiRepository.addPegawai({ ...resultParsing, satu_sehat_id });
    return successResponse(messageSuccessSave);
  }

  static async updatePegawai(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      PegawaiValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingPegawai = await PegawaiRepository.findPegawaiById(uuid);
    if (!existingPegawai) {
      throw new NotFoundException(messageErrorEdit, messageErrorIdNotFound);
    }

    if (data.nik) {
      if (data.nik != existingPegawai.nik) {
        const existingNikPegawai = await PegawaiRepository.findPegawaiByNIK(
          data.nik
        );
        if (existingNikPegawai) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await PegawaiRepository.updatePegawai(existingPegawai, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllPegawai(page, pageSize) {
    const result = await PegawaiRepository.getAllPegawai(page, pageSize);
    return successResponse(messageSuccessShow, result.pegawaiList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllPegawaiAktif() {
    const result = await PegawaiRepository.getAllPegawaiAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getPegawaiById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }
    const pegawai = await PegawaiRepository.findPegawaiById(uuid);
    if (!pegawai) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, pegawai);
  }

  static async getAllPegawaiAktif() {
    const pegawaiList = await PegawaiRepository.getAllPegawaiAktif();
    return successResponse(messageSuccessShow, pegawaiList);
  }

  static async searchPegawai(query, page, pageSize) {
    const result = await PegawaiRepository.searchPegawai(query, page, pageSize);
    return successResponse(messageSuccessShow, result.pegawaiList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async exportPegawai() {
    const result = await PegawaiRepository.exportPegawai();
    return successResponse(messageSuccessExport, result);
  }

  // Import all Pegawai
  static async importPegawai(filePath) {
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
        const name = data[0].data[i][2];
        const satu_sehat_id = data[0].data[i][3];
        const nik = data[0].data[i][4];
        const str = data[0].data[i][5];
        const tanggal_lahir = data[0].data[i][6];
        const gender = data[0].data[i][7];
        const status = data[0].data[i][8];

        // validate data
        if (!faskes_uuid || faskes_uuid == undefined) {
          error.push("Faskes UUID Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!name || name == undefined) {
          error.push("Name Pegawai Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!satu_sehat_id || satu_sehat_id == undefined) {
          error.push(
            "Satu Sehat ID Pegawai Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (!nik || nik == undefined) {
          error.push("NIK Pegawai Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!str || str == undefined) {
          error.push("NIK Pegawai Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (!tanggal_lahir || tanggal_lahir == undefined) {
          error.push(
            "Tanggal Lahir Pegawai  Pada Baris " + (no + 1) + " Kosong "
          );
          continue;
        }
        if (!gender || gender == undefined) {
          error.push("Gender Pegawai  Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }
        if (status == undefined) {
          error.push("Status Lokasi Pada Baris " + (no + 1) + " Kosong ");
          continue;
        }

        dataValid.push({
          faskes_uuid: faskes_uuid,
          name: name,
          tanggal_lahir: tanggal_lahir,
          satu_sehat_id: satu_sehat_id,
          nik: String(nik),
          str: str,
          gender: gender,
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
      const resultParsing = parseData(dataValid[i]);

      const validationResult = ZodValidator.validate(
        PegawaiValidation.CREATE,
        resultParsing
      );

      dataValidZod.push(validationResult);
    }

    try {
      let statusImport = [];
      // Proses data yang valid
      for (let i = 0; i < dataValidZod.length; i++) {
        await PegawaiRepository.addPegawai(dataValidZod[i]);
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

  static async deletePegawai(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorDelete);
    }

    const existingPegawai = await PegawaiRepository.findPegawaiById(uuid);
    if (!existingPegawai) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await PegawaiRepository.deletePegawai(uuid);
    return successResponse(messageSuccessDelete);
  }
}
