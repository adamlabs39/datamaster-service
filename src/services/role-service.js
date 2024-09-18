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
import RoleValidation from "../validations/role-validation.js";
import RoleRepository from "../repositories/role-repository.js";

export default class RoleService {
  static async createRole(data) {
    console.log(data)
    const validationResult = ZodValidator.validate(RoleValidation.CREATE, data);
    console.log("2")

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
    const result = await RoleRepository.getAllRole(name, page, pageSize);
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

  static async importRole(filePath) {
    return "Ongoing..";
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
