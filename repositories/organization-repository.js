import { Sequelize } from "sequelize";
import db from "../config/database.js";
import Organization from "../models/organization-model.js";

export default class OrganizationRepository {
  // Create a new Organization
  static async addOrganization(data) {
    try {
      const result = await db.transaction(async (tr) => {
        const organization = await Organization.create(data, {
          transaction: tr,
        });
        return organization;
      });
      return result;
    } catch (error) {
      throw new Error("Error while creating Organization: " + error.message);
    }
  }

  // Get all Organization
  static async getAllOrganization() {
    try {
      const organizationList = await Organization.findAll({
        where: {
          deletedAt: null,
        },
      });
      return organizationList;
    } catch (error) {
      throw new Error("Error while retrieving Organization: " + error.message);
    }
  }

  // Find a Organization by UUID
  static async findOrganization(uuid) {
    try {
      const organization = await Organization.findOne({ where: { uuid } });
      if (!organization) {
        throw new Error("Organization not found");
      }
      return organization;
    } catch (error) {
      throw new Error("Error while finding Organization: " + error.message);
    }
  }

  // Update a Organization by UUID
  static async updateOrganization(uuid, data) {
    try {
      const result = await db.transaction(async (tr) => {
        const organization = await this.findOrganization(uuid);
        const updatedOrganization = await organization.update(data, {
          transaction: tr,
        });
        return updatedOrganization;
      });
      return result;
    } catch (error) {
      throw new Error("Error while updating Organization: " + error.message);
    }
  }

  static async searchOrganization(query) {
    try {
      const organization = await Organization.findAll({
        where: {
          name: {
            [Sequelize.Op.iLike]: `%${query}%`,
          },
          deletedAt: null,
        },
      });
      return organization;
    } catch (error) {
      throw new Error("Error while searching Organization: " + error.message);
    }
  }

  // Delete a Organization by UUID
  static async deleteOrganization(uuid) {
    try {
      const result = await db.transaction(async (tr) => {
        const organization = await this.findOrganization(uuid);
        await organization.update(
          {
            deletedAt: Math.floor(Date.now() / 1000),
          },
          { transaction: tr }
        );
        return true;
      });
      return result;
    } catch (error) {
      throw new Error("Error while deleting Organization: " + error.message);
    }
  }
}
