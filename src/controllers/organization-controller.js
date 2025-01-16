import OrganizationService from "../services/organization-service.js";
import deleteFile from "../helpers/delete-file.js";
import { faskes_uuid_dummy } from "../helpers/faskes-uuid.js";
import {
  messageErrorFileNotFound,
  messageErrorImport,
  messageErrorOnlyExcel,
} from "../validations/message-validation-error.js";
import NotFoundException from "../errors/notfound-exception.js";
import BadRequestException from "../errors/bad_request-exception.js";
import path from "path";

export default class OrganizationController {
  static async createOrganization(req, res, nextFunction) {
    try {
      const body = {...req.body, faskes_uuid: req.author.faskesUuid};
      const result = await OrganizationService.createOrganization(body);
      res.status(201).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async updateOrganization(req, res, nextFunction) {
    try {
      const result = await OrganizationService.updateOrganization(
        req.params.uuid,
        req.body
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllOrganization(req, res, nextFunction) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = parseInt(req.query.limit) || 10;
      const name = req.query.name;
      const order_by = req.query.order_by || "ASC";

      const organizationList = await OrganizationService.getAllOrganization(
        name,
        page,
        pageSize, order_by, req.author.faskesUuid
      );
      res.status(200).json(organizationList);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async getAllOrganizationAktif(req, res, nextFunction) {
    try {
      const result = await OrganizationService.getAllOrganizationAktif();
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async importOrganization(req, res, nextFunction) {
    try {
      if (!req.file || !req.file.path) {
        throw new NotFoundException(
          messageErrorImport,
          messageErrorFileNotFound,
          404
        );
      }

      const ext = path.extname(req.file.originalname).toLowerCase();
      if (ext !== ".xls" && ext !== ".xlsx") {
        throw new BadRequestException(
          messageErrorImport,
          messageErrorOnlyExcel
        );
      }

      const result = await OrganizationService.importOrganization(
        req.author.faskesUuid ?? faskes_uuid_dummy,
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
      console.log(error);
      nextFunction(error);
    }
  }

  static async getOrganizationById(req, res, nextFunction) {
    try {
      const result = await OrganizationService.getOrganizationById(
        req.params.uuid
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }

  static async deleteOrganization(req, res, nextFunction) {
    try {
      const result = await OrganizationService.deleteOrganization(
        req.params.uuid
      );
      res.status(200).json(result);
    } catch (error) {
      nextFunction(error);
    }
  }
}
