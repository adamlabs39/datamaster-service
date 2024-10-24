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
    if (data.permissions) {
      data.permissions = JSON.stringify(data.permissions);
    }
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
    if (data.permissions) {
      data.permissions = JSON.stringify(data.permissions);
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

    // Parsing permissions jika ada di dalam result
    if (result && result.roleList) {
      result.roleList = result.roleList.map((role) => {
        if (role.permissions) {
          role.permissions = JSON.parse(role.permissions);
        }
        return role;
      });
    }

    return successResponse(messageSuccessShow, result.roleList, {
      page: result.paginationInfo.currentPage,
      page_size: result.paginationInfo.limit,
      total: result.totalItems,
    });
  }

  static async getAllRoleAktif() {
    const resultSeq = await RoleRepository.getAllRoleAktif();
    let result = Utils.convertSequelizeResultToSnakeCase(resultSeq); // Ubah dari const ke let

    if (result) {
      result = result.map((role) => {
        if (role.permissions) {
          role.permissions = JSON.parse(role.permissions); // Parse JSON jika ada
        }
        return role;
      });
    }

    return Result.responseMessagePayload(messageSuccessShow, result);
  }

  static async exportRole() {
    const resultSeq = await RoleRepository.exportRole();

    let result = Utils.convertSequelizeResultToSnakeCase(resultSeq); // Ubah dari const ke let

    if (result) {
      result = result.map((role) => {
        if (role.permissions) {
          role.permissions = JSON.parse(role.permissions); // Parse JSON jika ada
        }
        return role;
      });
    }

    return Result.responseMessagePayload(messageSuccessShow, result);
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

      try {
        const validationResult = ZodValidator.validate(RoleValidation.CREATE, {
          code: code,
          name: name,
          status: true,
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

    if (existingRole.permissions) {
      existingRole.permissions = JSON.parse(existingRole.permissions); // Parse JSON jika ada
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
