import sequelizeInstance from "@adameds/model-sdk/instance";
import { PartOfOrganizationRepository } from "../repositories/part-of-organization-repository.js";
import ZodValidator from "../validations/validator.js";
import { PartOfOrganizationValidation } from "../validations/part-of-organization-validation.js";
import { HttpException, HttpStatus } from "../errors/http-exception.js";
import { generateErrorResponse, generateSuccessResponse } from "../helpers/generate-message.js";
import { GlobalValidation } from "../validations/global-validation.js";
import { PartOfLocationModel } from "@adameds/model-sdk/datamaster";
import OrganizationRepository from "../repositories/organization-repository.js";
import FaskesRepository from "../repositories/faskes-repository.js";
import { validateAddress } from "../helpers/helper.js";
import { uuidv7 } from "uuidv7";
import { AddressRepository } from "../repositories/address-repository.js";
import { AddressModel } from "@adameds/model-sdk/setting";

export class PartOfOrganizationService {
  static async create(request) {
    const faskes = await FaskesRepository.findByUuid(request.faskes_uuid);
    request.organization_ihs_number = faskes.organization_ihs_number;
    ZodValidator.validate(PartOfOrganizationValidation.CREATE, request);
    await validateAddress({
      province_code: request.address.prov,
      distric_code: request.address.city,
      sub_distric_code: request.address.district,
      village_code: request.address.village,
    });
    let partOfValid = await OrganizationRepository.findByUuid(request.part_of, request.faskes_uuid);
    if (!partOfValid) {
      partOfValid = await PartOfOrganizationRepository.findByUuid(request.faskes_uuid, request.part_of);
      if (!partOfValid) {
        throw new HttpException(generateErrorResponse("Gagal", "notfound", "part_of tidak ditemukan"), HttpStatus.NOT_FOUND);
      }
      request.part_of_name = partOfValid.name;
    }
    await sequelizeInstance.transaction(async (tr) => {
      const address_uuid = uuidv7();
      const address = {
        uuid: address_uuid,
        faskesUuid: request.faskes_uuid,
        fullAddress: request.address.full_address,
        prov: request.address.prov,
        city: request.address.city,
        district: request.address.district,
        rt: request.address.rt,
        rw: request.address.rw,
        village: request.address.village,
        postalCode: request.address.postal_code,
        country: request.address.country,
      };
      request.address_uuid = address_uuid;
      request.part_of_name = partOfValid.name;
      await Promise.all([PartOfOrganizationRepository.save(request, tr), AddressRepository.save(address, AddressModel, tr)]);
    });
    return generateSuccessResponse("Berhasil membuat part of organisasi");
  }

  static async update(request) {
    ZodValidator.validate(PartOfOrganizationValidation.UPDATE, request);
    let partOfOrg = await PartOfOrganizationRepository.findByUuid(request.faskes_uuid, request.part_of);
    if (!partOfOrg) {
      partOfOrg = await OrganizationRepository.findByUuid(request.part_of, request.faskes_uuid);
      if (!partOfOrg) {
        throw new HttpException(generateErrorResponse("Gagal", "notfound", `uuid ${request.uuid} tidak ditemukan`), HttpStatus.NOT_FOUND);
      }
    }
    const address = await AddressRepository.findByUuid({ faskes_uuid: request.faskes_uuid, uuid: request.address.uuid }, AddressModel);
    if (!address) {
      throw new HttpException(generateErrorResponse("Gagal", "notfound", `uuid ${request.uuid} tidak ditemukan`), HttpStatus.NOT_FOUND);
    }
    await validateAddress({
      province_code: request.address.prov,
      distric_code: request.address.city,
      sub_distric_code: request.address.district,
      village_code: request.address.village,
    });
    await sequelizeInstance.transaction(async (tr) => {
      const address = {
        uuid: request.address.uuid,
        faskesUuid: request.faskes_uuid,
        fullAddress: request.address.full_address,
        prov: request.address.prov,
        city: request.address.city,
        district: request.address.district,
        rt: request.address.rt,
        rw: request.address.rw,
        village: request.address.village,
        postalCode: request.address.postal_code,
        country: request.address.country,
      };
      request.address_uuid = request.address.uuid;
      request.part_of_name = partOfValid.name;

      const [affected1, affected2] = await Promise.all([PartOfOrganizationRepository.update({ ...request, ...partOfOrg }, tr), AddressRepository.update(address, tr)]);
      if (affected1 !== 1 && affected2 !== 1) {
        throw new HttpException(generateErrorResponse("Gagal", "internal server error", "gagal memperbarui organisasi"), HttpStatus.INTERNAL_SERVER_ERROR);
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
