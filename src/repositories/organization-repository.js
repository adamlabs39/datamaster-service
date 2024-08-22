import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Organization from "../models/organization-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";

export default class OrganizationRepository {
  // Create a new Organization
  static async addOrganization(data) {
    const result = await db.transaction(async (tr) => {
      await this.findOrganizationByCode(data.code);
      await this.findOrganizationBySatuSehatID(data.satu_sehat_id);

      const organization = await Organization.create(data, {
        transaction: tr,
      });
      return organization;
    });
    return result;
  }

  static async getAllOrganizationAktif() {
    return await Organization.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  // Get all Organization
  // Get all Organization
  static async getAllOrganization(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Organization.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      organizationList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a Organization by UUID
  static async findOrganizationByCode(code) {
    const organization = await Organization.findOne({ where: { code: code } });
    if (organization) {
      throw new DatabaseException(`Code Organization sudah terdaftar`, 409);
    }

    return !organization;
  }

  static async findOrganizationBySatuSehatID(satu_sehat_id) {
    const organization = await Organization.findOne({
      where: { satu_sehat_id: satu_sehat_id },
    });
    if (organization) {
      throw new DatabaseException(`Satu sehat id sudah terdaftar`, 409);
    }

    return !organization;
  }

  // Find a Organization by UUID
  static async findOrganization(uuid) {
    const organization = await Organization.findOne({ where: { uuid } });
    if (!organization) {
      throw new NotFoundException();
    }
    return organization;
  }

  // Update a Organization by UUID
  static async updateOrganization(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const organization = await this.findOrganization(uuid);
      if (data.code) {
        if (data.code != organization.code) {
          await this.findOrganizationByCode(data.code);
        }
      }

      if (data.satu_sehat_id) {
        if (data.satu_sehat_id != organization.satu_sehat_id) {
          await this.findOrganizationBySatuSehatID(data.satu_sehat_id);
        }
      }

      const updatedOrganization = await organization.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        {
          transaction: tr,
        }
      );
      return updatedOrganization;
    });
    return result;
  }

  static async searchOrganization(query, page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Organization.findAndCountAll({
      where: {
        deletedAt: null,
        name: {
          [Sequelize.Op.iLike]: `%${query}%`,
        },
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      organizationList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async exportOrganization() {
    return await Organization.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importOrganization(data) {
    // proses input to db

    return true;
  }

  // Delete a Organization by UUID
  static async deleteOrganization(uuid) {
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
  }
}
