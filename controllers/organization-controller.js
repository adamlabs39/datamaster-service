import OrganizationService from "../services/organization-service.js";

export default class OrganizationController {
  static async createOrganization(req, res) {
    try {
      const newOrganization = await OrganizationService.createOrganization(
        req.body
      );
      res.status(201).json(newOrganization);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateOrganization(req, res) {
    try {
      const updatedOrganization = await OrganizationService.updateOrganization(
        req.params.uuid,
        req.body
      );
      res.status(200).json(updatedOrganization);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getAllOrganization(req, res) {
    try {
      const query = req.query.name;

      if (query) {
        const organizationList = await OrganizationService.searchOrganization(
          query
        );
        res.status(200).json(organizationList);
      } else {
        const organizationList = await OrganizationService.getAllOrganization();
        res.status(200).json(organizationList);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getOrganizationById(req, res) {
    try {
      const organization = await OrganizationService.getOrganizationById(
        req.params.uuid
      );
      res.status(200).json(organization);
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async deleteOrganization(req, res) {
    try {
      await OrganizationService.deleteOrganization(req.params.uuid);
      res.status(204).send();
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}
