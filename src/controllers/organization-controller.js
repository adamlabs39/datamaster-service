import OrganizationService from "../services/organization-service.js";
import deleteFile from "../helpers/delete-file.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";

export default class OrganizationController {
  static async createOrganization(req, res, nextFunction) {
    try {
      // const faskes_uuid = res.locals.jwtData.faskesUuid;
      const body = { ...req.body, faskes_uuid: faskes_uuid_dummy };

      const newOrganization = await OrganizationService.createOrganization(
        body
      );
      res.status(201).json(newOrganization);
    } catch (error) {
      // console.log(res.locals);
      nextFunction(error);
    }
  }

  static async updateOrganization(req, res, nextFunction) {
    try {
      const updatedOrganization = await OrganizationService.updateOrganization(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedOrganization);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllOrganization(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const query = req.query.name;

      // if (query) {
      //   const organizationList = await OrganizationService.searchOrganization(
      //     query,
      //     page,
      //     pageSize
      //   );
      //   res.status(200).json(organizationList);
      // } else {
      const organizationList = await OrganizationService.getAllOrganization(
        page,
        pageSize
      );
      res.status(200).json(organizationList);
      // }
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllOrganizationAktif(req, res, nextFunction) {
    try {
      const organizationList =
        await OrganizationService.getAllOrganizationAktif();
      res.status(200).json(organizationList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importOrganization(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException("File tidak ditemukan dalam request.", 404);
      }
      const result = await OrganizationService.importOrganization(
        req.file.path
      );

      await deleteFile(req.file.path);

      res.status(200).json(result);
    } catch (error) {
      if (req.file && req.file.path) {
        await deleteFile(req.file.path);
      }
      nextFunction(error);
    }
  }

  static async exportOrganization(req, res, nextFunction) {
    try {
      const data = await OrganizationService.exportOrganization();
      res.status(200).json(data);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getOrganizationById(req, res, nextFunction) {
    try {
      const organization = await OrganizationService.getOrganizationById(
        req.params.uuid
      );
      res.status(200).json(organization);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteOrganization(req, res, nextFunction) {
    try {
      const organization = await OrganizationService.deleteOrganization(
        req.params.uuid
      );
      res.status(200).send(organization);
    } catch (error) {
      nextFunction(error);
    }
  }
}
