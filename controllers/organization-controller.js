import OrganizationService from "../services/organization-service.js";

export default class OrganizationController {
  static async createOrganization(req, res, nextFunction) {
    try {
      const newOrganization = await OrganizationService.createOrganization(
        req.body
      );
      res.status(201).json(newOrganization);
    } catch (error) {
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
      const page = req.query.page;
      const pageSize = req.query.pageSize;
      // console.log("pageSize",typeof(req.query.pageSize));
      const query = req.query.name;

      if (query) {
        const organizationList = await OrganizationService.searchOrganization(
          query,
          page,
          pageSize
        );
        res.status(200).json(organizationList);
      } else {
        const organizationList = await OrganizationService.getAllOrganization(
          page,
          pageSize
        );
        res.status(200).json(organizationList);
      }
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
      res.status(204).send(organization);
    } catch (error) {
      nextFunction(error);
    }
  }
}
