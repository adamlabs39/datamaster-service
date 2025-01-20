import SuratRepository from "../repositories/surat-repository.js";
import SuratValidation from "../validations/surat-validation.js";
import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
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
  messageSuccessImport,
  messageSuccessSave,
  messageSuccessShow,
} from "../validations/message-validation-error.js";
import ConflictException from "../errors/conflict-exception.js";
import Utils from "../helpers/utils.js";
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import Result from "../response/result.js";
import { ZodError } from "zod";
import { isCodeOrnameAlredyExist, isThereDuplicate, parseExcel } from "../helpers/helper.js";
import { GeneralConsenMasterModel, SuratModel } from "@adameds/model-sdk/datamaster";

export default class SuratService {

  static async createSurat(data) {
    ZodValidator.validate(SuratValidation.CREATE, data);
    await isCodeOrnameAlredyExist(data, SuratModel);
    await SuratRepository.addSurat(data);
    return successResponse(messageSuccessSave);
  }

  static async updateSurat(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      SuratValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingSurat = await SuratRepository.findSuratById(uuid);
    if (!existingSurat) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingSurat.code) {
        const existingCodeSurat = await SuratRepository.findSuratByCode(
          data.code
        );
        if (existingCodeSurat) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await SuratRepository.updateSurat(existingSurat, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllSurat(request) {
    const result = await SuratRepository.getAllSurat(request);
    return successResponse(messageSuccessShow, result.suratList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllSuratAktif(faskes_uuid) {
    const result = await SuratRepository.getAllSuratAktif(faskes_uuid);
    return successResponse(messageSuccessShow, result);
  }

  static async exportSurat() {
    const result = await SuratRepository.exportSurat();
    return successResponse(messageSuccessExport, result);
  }

  static async importSurat(faskesUuid, filePath) {
    const data = await parseExcel(filePath);
    const generalConsenList = [];
    data.eachRow((g, index) => {
      if(index == 1) return;
      generalConsenList.push({
        faskes_uuid: faskesUuid,
        code: g.values[2],
        name: g.values[3],
        isi_surat: g.values[4],
        status: true,
      })
    });
    isThereDuplicate(generalConsenList.map(g => g.name.toLowerCase()).filter(g => g !== null || g !== undefined), "name");
    isThereDuplicate(generalConsenList.map(g => g.code.toLowerCase()).filter(g => g !== null || g !== undefined), "code");
    
    // // let mError = [];
    // // let total_import = 0;
    // // let success = 0;
    // // let failed = 0;

    // // const fileBuffer = await fs.readFile(filePath);

    // // const data = xlsx.parse(fileBuffer);
    // // total_import = data[0].data.length - 1;

    // // for (let i = 1; i < data[0].data.length; i++) {
    // //   const no = data[0].data[i][0];
    // //   const code = data[0].data[i][1];
    // //   const name = data[0].data[i][2];
    // //   const isiSurat = data[0].data[i][3];
    // //   const status = data[0].data[i][4];

    // //   try {
    // //     const validationResult = ZodValidator.validate(SuratValidation.CREATE, {
    // //       code: code,
    // //       name: name,
    // //       isi_surat: isiSurat,
    // //       status: status != undefined ? status : true,
    // //     });

    // //     await SuratRepository.addSurat({
    // //       faskes_uuid: faskesUuid,
    // //       ...validationResult,
    // //     });

    // //     success++;
    // //   } catch (e) {
    // //     if (e instanceof ZodError) {
    // //       e.errors.forEach((err) => {
    // //         mError.push({
    // //           row: no,
    // //           field: err.path.join("."),
    // //           message: err.message,
    // //         });
    // //       });
    // //     } else {
    // //       e.errors.forEach((err) => {
    // //         mError.push({
    // //           row: no,
    // //           field: err.path ?? "Unknown",
    // //           message: err.message ?? messageErrorSave,
    // //         });
    // //       });
    // //     }
    // //     failed++;
    // //   }
    // }

    // return Result.responseMessagePayload(messageSuccessImport, {
    //   total_import: total_import,
    //   success: success,
    //   failed: failed,
    //   errors: mError,
    // });
  }

  static async getSuratById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const existingSurat = await SuratRepository.findSuratById(uuid);
    if (!existingSurat) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    const surat = await SuratRepository.findSuratById(uuid);
    return successResponse(messageSuccessShow, surat);
  }

  static async deleteSurat(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingSurat = await SuratRepository.findSuratById(uuid);
    if (!existingSurat) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await SuratRepository.deleteSurat(existingSurat);
    return successResponse(messageSuccessDelete);
  }
}
