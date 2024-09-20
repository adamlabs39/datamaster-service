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
import RoleValidation from "../validations/role-validation.js";
import RoleRepository from "../repositories/role-repository.js";
import Result from "../response/result.js";
import { ZodError } from "zod";

export default class RoleService {
  static async createRole(data) {
    const validationResult = ZodValidator.validate(RoleValidation.CREATE, data);

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingCodeRole = await RoleRepository.findRoleByCode(data.code);
    if (existingCodeRole) {
      throw new ConflictException();
    }

    await RoleRepository.addRole(data);
    return successResponse(messageSuccessSave);
  }

  static async updateRole(uuid, data) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorEdit, messageErrorUuidNotValid);
    }

    const validationResult = ZodValidator.validate(RoleValidation.UPDATE, data);

    if (validationResult.errors) {
      throw new ValidationException({ errors: validationResult.errors });
    }

    const existingRole = await RoleRepository.findRoleById(uuid);
    if (!existingRole) {
      throw new NotFoundException(messageErrorEdit, messageErrorDataNotFound);
    }

    if (data.code) {
      if (data.code != existingRole.code) {
        const existingCodeRole = await RoleRepository.findRoleByCode(data.code);
        if (existingCodeRole) {
          throw new ConflictException(messageErrorEdit, messageErrorConflict);
        }
      }
    }

    await RoleRepository.updateRole(existingRole, data);
    return successResponse(messageSuccessEdit);
  }

  static async getAllRole(name, page, pageSize) {
    const result = await RoleRepository.getAllRole(
      name,
      parseInt(page) || 1,
      parseInt(pageSize) || 10
    );
    return successResponse(messageSuccessShow, result.roleList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllRoleAktif() {
    const result = await RoleRepository.getAllRoleAktif();
    return successResponse(messageSuccessShow, result);
  }

  static async exportRole() {
    const result = await RoleRepository.exportRole();
    return successResponse(messageSuccessExport, result);
  }

  static async importRole(faskesUuid, filePath) {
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
      const permissions = data[0].data[i][3];
      const status = data[0].data[i][4];
      const jsonPermissions = JSON.parse(permissions);

      try {
        const validationResult = ZodValidator.validate(RoleValidation.CREATE, {
          code: code,
          name: name,
          permissions: jsonPermissions,
          status: status != undefined ? status : true,
        });

        await RoleRepository.addRole({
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

  static async getRoleById(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(messageErrorShow);
    }

    const existingRole = await RoleRepository.findRoleById(uuid);
    if (!existingRole) {
      throw new NotFoundException(messageErrorShow, messageErrorDataNotFound);
    }

    return successResponse(messageSuccessShow, existingRole);
  }

  static async deleteRole(uuid) {
    const checkUUID = Utils.validateUUID(uuid);
    if (!checkUUID) {
      throw new BadRequestException(
        messageErrorDelete,
        messageErrorUuidNotValid
      );
    }

    const existingRole = await RoleRepository.findRoleById(uuid);
    if (!existingRole) {
      throw new NotFoundException(messageErrorDelete, messageErrorDataNotFound);
    }

    await RoleRepository.deleteRole(existingRole);
    return successResponse(messageSuccessDelete);
  }
}
