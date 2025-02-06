import sequelizeInstance from "@adameds/model-sdk/instance";
import { PartOfOrganizationRepository } from "../repositories/part-of-organization-repository.js";
import ZodValidator from "../validations/validator.js";
import { PartOfOrganizationValidation } from "../validations/part-of-organization-validation.js";
import { HttpException, HttpStatus } from "../errors/http-exception.js";
import { generateErrorResponse, generateSuccessResponse } from "../helpers/generate-message.js";
import { GlobalValidation } from "../validations/global-validation.js";
import { PartOfLocationModel } from "@adameds/model-sdk/datamaster";
import OrganizationRepository from "../repositories/organization-repository.js";
import FaskesRepository from "../repositories/faskes-repository.js"

export class PartOfOrganizationService {
  static async create(request) {
    const faskes = await FaskesRepository.findByUuid(request.faskes_uuid);
    request.organization_ihs_number = faskes.organization_ihs_number;
    ZodValidator.validate(request, PartOfOrganizationValidation.CREATE);
    let partOfValid = await OrganizationRepository.findByUuid(request.part_of, request.faskes_uuid);
    if (!partOfValid) {
      partOfValid = await PartOfOrganizationRepository.findByUuid(request.faskes_uuid, request.uuid);
      if (!partOfValid) {
        throw new HttpException(generateErrorResponse("Gagal", "notfound", "part_of tidak ditemukan"), HttpStatus.NOT_FOUND);
      }
      request.part_of_name = partOfValid.name;
    }
    await sequelizeInstance.transaction(async (tr) => {
      await PartOfOrganizationRepository.save(request, tr);
    });
  }

  static async update(request) {
    ZodValidator.validate(request, PartOfOrganizationValidation.UPDATE);
    const partOfOrg = await PartOfOrganizationRepository.findByUuid(request.faskes_uuid, request.uuid);
    if (!partOfOrg) {
      throw new HttpException(generateErrorResponse("Gagal", "notfound", `uuid ${request.uuid} tidak ditemukan`), HttpStatus.NOT_FOUND);
    }
    await sequelizeInstance.transaction(async (tr) => {
      const affected = await PartOfOrganizationRepository.update({ ...request, ...partOfOrg }, tr);
      if (affected !== 1) {
        throw new HttpException(generateErrorResponse("Gagal", "internal server error"), HttpStatus.INTERNAL_SERVER_ERROR);
      }
    });
    return generateSuccessResponse(`Berhasil memperbarui part of organisasi`);
  }

  static async delete(request) {
    ZodValidator.validate(GlobalValidation.UUID_FASKES_UUID, request);
    const isExist = await PartOfOrganizationRepository.findByUuid(request.faskes_uuid, request.uuid);
    if (!isExist) {
      throw new HttpException(generateErrorResponse("Gagal", "notfound", `uuid ${request.uuid} tidak ditemukan`), HttpStatus.NOT_FOUND);
    }
    await sequelizeInstance.transaction(async (tr) => {
      const affected = await PartOfOrganizationRepository.delete(isExist, PartOfLocationModel, tr);
      if (affected !== 1) {
        throw new HttpException(generateErrorResponse("Gagal", "internal server error"), HttpStatus.INTERNAL_SERVER_ERROR);
      }
    });
    return generateSuccessResponse("Berhasil menghapus part of organisasi");
  }
}
