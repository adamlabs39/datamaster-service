import ZodValidator from "../validations/validator.js";
import ValidationException from "../errors/validation-exception.js";
import successResponse from "../response/result-response.js";
import xlsx from "node-xlsx";
import fs from "fs/promises";
import ConflictException from "../errors/conflict-exception.js";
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
import BadRequestException from "../errors/bad_request-exception.js";
import NotFoundException from "../errors/notfound-exception.js";
import Utils from "../helpers/utils.js";
import VoucherRepository from "../repositories/voucher-repository.js";
import VoucherValidation from "../validations/voucher-validation.js";
import { ZodError } from "zod";
import Result from "../response/result.js";
import { parseDateString } from "../helpers/date-parsing.js";

export default class VoucherService {
  static async createVoucher(data) {
    const validationResult = ZodValidator.validate(
      VoucherValidation.CREATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeVoucher = await VoucherRepository.findVoucherByCode(
      data.code
    );
    if (existingCodeVoucher) {
      throw new ConflictException();
    }

    await VoucherRepository.addVoucher(data);
    return successResponse(messageSuccessSave);
  }

  static async updateVoucher(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(
      VoucherValidation.UPDATE,
      data
    );

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingVoucher = await VoucherRepository.findVoucherById(uuid);
    if (!existingVoucher) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingVoucher.code) {
        const existingCodeVoucher = await VoucherRepository.findVoucherByCode(
          data.code
        );
        if (existingCodeVoucher) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await VoucherRepository.updateVoucher(existingVoucher, data);
    return successResponse(messageSuccessEdit);
  }

  static async exportVoucher() {
    const result = await VoucherRepository.exportVoucher();
    return successResponse(messageSuccessExport, result);
  }

  // Import all Voucher
  static async importVoucher(faskesUuid, filePath) {
    let mError = [];
    let total_import = 0;
    let success = 0;
    let failed = 0;

    const fileBuffer = await fs.readFile(filePath);

    const data = xlsx.parse(fileBuffer);
    total_import = data[0].data.length - 1;

    for (let i = 1; i < data[0].data.length; i++) {
      const no = data[0].data[i][0];
      const code = data[0].data[i][1];
      const name = data[0].data[i][2];
      const startDate = data[0].data[i][3];
      const endDate = data[0].data[i][4];
      const qty = data[0].data[i][5];
      const type = data[0].data[i][6];
      const value = data[0].data[i][7];

      const startDateTime = new Date(parseDateString(startDate));
      const endDateTime = new Date(parseDateString(endDate));

      try {
        const validationResult = ZodValidator.validate(
          VoucherValidation.CREATE,
          {
            code: code,
            name: name,
            start_date: startDateTime.getTime(),
            end_date: endDateTime.getTime(),
            qty: qty,
            type: type,
            value: value,
            status: true,
          }
        );

        await VoucherRepository.addVoucher({
          faskes_uuid: faskesUuid,
          ...validationResult,
        });

        success++;
      } catch (e) {
        console.log(e);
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
              message: messageErrorSave,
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

  static async getAllVoucher(name, page, pageSize) {
    const result = await VoucherRepository.getAllVoucher(
      name,
      parseInt(page) || 1,
      parseInt(pageSize) || 10
    );
    return successResponse(messageSuccessShow, result.voucherList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllVoucherAktif() {
    const result = await VoucherRepository.getAllVoucherAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async getVoucherById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const existingVoucher = await VoucherRepository.findVoucherById(uuid);
    if (!existingVoucher) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, existingVoucher);
  }

  static async deleteVoucher(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingVoucher = await VoucherRepository.findVoucherById(uuid);
    if (!existingVoucher) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await VoucherRepository.deleteVoucher(existingVoucher);
    return successResponse(messageSuccessDelete);
  }
}
