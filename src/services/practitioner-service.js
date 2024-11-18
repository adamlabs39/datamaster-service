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
import PractitionerPoliService from "./practitioner_poli-service.js";
import db from "../configurations/database.js";
import PegawaiService from "./pegawai-service.js";
import LokasiService from "./lokasi-service.js";
import { log } from "console";

export default class PractitionerService {
  static async createPractitioner(data) {
    return db.transaction(async (transaction) => {
      const validationResult = ZodValidator.validate(
        PractitionerValidation.CREATE_DOKTER,
        data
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

      // const satu_sehat_id = await SatuSehatId.getSatuSehatIdByNik(pegawai.nik);

      const { uuid: practitioner_uuid } =
        await PractitionerRepository.addPractitioner(
          {
            ...data,
            satu_sehat_id: null,
          },
          transaction
        );

      const { status, faskes_uuid, practitioner_poli } = data;
      const practitionerPoli = practitioner_poli.map((pPoli) => ({
        ...pPoli,
        practitioner_uuid,
        faskes_uuid,
        status,
      }));

      await Promise.all([
        ...practitionerPoli.map((pPoli) =>
          PractitionerPoliService.createPractitionerPoli(pPoli, transaction)
        ),
      ]);

      return successResponse(messageSuccessSave);
    });
  }

  static async createPractitionerNonDoctor(data) {
    return db.transaction(async (transaction) => {
      const validationResult = ZodValidator.validate(
        PractitionerValidation.CREATE_NON_DOKTER,
        data
      );

      if (validationResult.errors) {
        throw new ValidationException({
          message: messageErrorSave,
          errors: validationResult.errors,
        });
      }
      if (data.code_bpjs) {
        const existingCodePractitioner =
          await PractitionerRepository.findPractitionerByCodeBpjs(
            data.code_bpjs
          );

        if (existingCodePractitioner) {
          throw new ConflictException();
        }
      }

      await PractitionerRepository.addPractitioner(data, transaction);
      return successResponse(messageSuccessSave);
    });
  }

  static async updatePractitioner(uuid, data) {
    log(data)
    return db.transaction(async (transaction) => {
      const checkUUID = Utils.validateUUID(uuid);
      if (!checkUUID) {
        throw new BadRequestException(
          messageErrorEdit,
          messageErrorUuidNotValid
        );
      }

      const validationResult = ZodValidator.validate(
        PractitionerValidation.UPDATE_DOKTER,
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

      const { practitioner_poli, faskes_uuid } = data;

      if (practitioner_poli) {
        await Promise.all(
          practitioner_poli.map((p) => {
            if (p.is_deleted) {
              return PractitionerPoliService.deletePractitionerPoli(
                p.uuid,
                transaction
              );
            } else if (p.uuid) {
              return PractitionerPoliService.updatePractitionerPoli(
                p.uuid,
                { lokasi_uuid: p.lokasi_uuid },
                transaction
              );
            } else {
              return PractitionerPoliService.createPractitionerPoli(
                { practitioner_uuid: uuid, ...p, faskes_uuid, status: true },
                transaction
              );
            }
          })
        );
      }

      await PractitionerRepository.updatePractitioner(
        existingPractitioner,
        data,
        transaction
      );

      return successResponse(messageSuccessEdit);
    });
  }

  static async updatePractitionerNonDokter(uuid, data) {
    return db.transaction(async (transaction) => {
      const checkUUID = Utils.validateUUID(uuid);
      if (!checkUUID) {
        throw new BadRequestException(
          messageErrorEdit,
          messageErrorUuidNotValid
        );
      }

      const validationResult = ZodValidator.validate(
        PractitionerValidation.UPDATE_NON_DOKTER,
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

      await PractitionerRepository.updatePractitioner(
        existingPractitioner,
        data,
        transaction
      );

      return successResponse(messageSuccessEdit);
    });
  }

  static async getAllPractitioner(name, doctor, non_doctor, page, pageSize) {
    const resultPractitioner =
      await PractitionerRepository.getAllPractitioner();

    const practitionerList =
      Utils.convertSequelizeResultToSnakeCase(resultPractitioner);
    const practitionerUuids = practitionerList.map(
      (practitioner) => practitioner.uuid
    );

    const practitionerPoli =
      await PractitionerPoliService.getAllPractitionerPoliByPractitionerUuids(
        practitionerUuids
      );

    const lokasiUuids = practitionerPoli.map((poli) => poli.lokasi_uuid);
    const lokasi = await LokasiService.getLokasiNameByUuids(lokasiUuids);

    const result = await Promise.all(
      practitionerList.map(async (practitioner) => {
        const relatedPoli = await this.mapPoli(
          practitionerPoli.filter(
            (poli) => poli.practitioner_uuid === practitioner.uuid
          ),
          lokasi
        );

        const relatedPegawai = await PegawaiService.getPegawaiByUuid(
          practitioner.pegawai_uuid
        );

        return {
          ...practitioner,
          practitioner_poli: relatedPoli.length > 0 ? relatedPoli : null,
          detail_pegawai: relatedPegawai ?? null,
        };
      })
    );

    let filteredResult = name
      ? result.filter((practitioner) =>
          practitioner.detail_pegawai?.name
            .toLowerCase()
            .includes(name.toLowerCase())
        )
      : result;

    if (doctor == "true" && non_doctor != "true") {
      filteredResult = filteredResult.filter(
        (practitioner) => practitioner.is_doctor
      );
    } else if (non_doctor == "true" && doctor != "true") {
      filteredResult = filteredResult.filter(
        (practitioner) => !practitioner.is_doctor
      );
    }

    const { paginatedResult, paginationInfo } = this.paginateResults(
      filteredResult,
      parseInt(page) || 1,
      parseInt(pageSize) || 10
    );

    return Result.responseWithPaginate(
      messageSuccessShow,
      paginationInfo,
      paginatedResult
    );
  }

  static mapPoli = (poli, lokasi) => {
    return poli.map((p) => {
      const lokasiInfo = lokasi.find((l) => l.uuid === p.lokasi_uuid);
      return {
        uuid: p.uuid,
        lokasi_uuid: p.lokasi_uuid,
        lokasi_name: lokasiInfo ? lokasiInfo.name : null,
      };
    });
  };

  static paginateResults(result, page, pageSize) {
    const totalItems = result.length;
    const startIndex = (page - 1) * pageSize;
    const endIndex = page * pageSize;
    const paginatedResult = result.slice(startIndex, endIndex);
    const paginationInfo = { page, page_size: pageSize, total: totalItems };

    return { paginatedResult, paginationInfo };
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
      const tipePraktisi = data[0].data[i][1];
      const namaPraktisi = data[0].data[i][2];
      const kodeBpjs = data[0].data[i][3];
      const sip = data[0].data[i][4];
      const str = data[0].data[i][5];
      const kodeAntrianDokter = data[0].data[i][6];
      const pelayanan = data[0].data[i][7];
      const status = true;

      try {
        let practitionerPoli = [];
        let validationResult = null;
        const { uuid: pegawaiUuid } = await PegawaiService.getPegawaiByName(
          namaPraktisi
        );
        const is_doctor = tipePraktisi == "Dokter" ? true : false;

        if (is_doctor) {
          const pelayananList = pelayanan.split(",").map((p) => p.trim());

          // Get all lokasi data first
          const lokasiData = await Promise.all(
            pelayananList.map(async (p) => {
              return await LokasiService.getLokasiByName(p);
            })
          );

          practitionerPoli = lokasiData.map((lokasi) => ({
            lokasi_uuid: lokasi.uuid,
            lokasi_name: lokasi.name,
          }));

          const practitionerData = {
            pegawai_uuid: pegawaiUuid,
            sip: String(sip),
            str: String(str),
            code_bpjs: String(kodeBpjs),
            is_doctor: is_doctor,
            code_antrian_dokter: kodeAntrianDokter,
            status: status,
            practitioner_poli: practitionerPoli,
          };

          validationResult = ZodValidator.validate(
            PractitionerValidation.CREATE_DOKTER,
            practitionerData
          );
        } else {
          validationResult = ZodValidator.validate(
            PractitionerValidation.CREATE_NON_DOKTER,
            {
              pegawai_uuid: pegawaiUuid,
              str: String(str),
              is_doctor: is_doctor,
              status: true,
            }
          );
        }

        await db.transaction(async (transaction) => {
          // console.log(practitionerPoli);
          // Create practitioner and get the UUID
          // console.log(validationResult);
          const { uuid: practitioner_uuid } =
            await PractitionerRepository.addPractitioner(
              {
                faskes_uuid: faskesUuid,
                ...validationResult,
                // status: true, // Use validated data
              },
              transaction
            );

          if (is_doctor && practitionerPoli.length > 0) {
            // Prepare practitioner poli data with required fields
            const practitionerPoliData = practitionerPoli.map((pPoli) => ({
              practitioner_uuid,
              faskes_uuid: faskesUuid,
              lokasi_uuid: pPoli.lokasi_uuid,
              status: true,
            }));

            // Create practitioner poli entries
            await Promise.all(
              practitionerPoliData.map((pPoli) =>
                PractitionerPoliService.createPractitionerPoli(
                  pPoli,
                  transaction
                )
              )
            );
          }
        });

        success++;
      } catch (e) {
        console.log("EROR", e);
        if (e instanceof ZodError) {
          e.errors.forEach((err) => {
            mError.push({
              row: no,
              field: err.path.join("."),
              message: err.message,
            });
          });
        } else {
          if (e.errors) {
            e.errors.forEach((err) => {
              mError.push({
                row: no,
                field: err.path ?? "Unknown",
                message: err.message ?? messageErrorSave,
              });
            });
          } else {
            mError.push({
              row: no,
              message: e.message ?? messageErrorSave,
            });
          }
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
    if (!practitioner) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }
    const detailPegawai = await PegawaiService.getPegawaiByUuid(
      practitioner.pegawai_uuid
    );
    const practitionerPoli =
      await PractitionerPoliService.getAllPractitionerPoliByPractitionerUuid(
        uuid
      );
    const lokasiUuids = practitionerPoli.map((poli) => poli.lokasi_uuid);
    const lokasiInfo = await LokasiService.getLokasiNameByUuids(lokasiUuids);
    const practitionerPoliWithLokasi = practitionerPoli.map((poli) => {
      const lokasi = lokasiInfo.find((l) => l.uuid === poli.lokasi_uuid);
      return {
        ...poli,
        lokasi_name: lokasi ? lokasi.name : null,
      };
    });
    const result = {
      ...Utils.convertSequelizeResultToSnakeCase(practitioner),
      detail_pegawai: detailPegawai,
      practitioner_poli: practitionerPoliWithLokasi,
    };

    return Result.responseMessagePayload(messageSuccessShow, result);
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
