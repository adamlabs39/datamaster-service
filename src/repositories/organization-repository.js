import { Op } from "sequelize";
import db from "../configurations/database.js";
import Organization from "../models/organization-model.js";

export default class OrganizationRepository {
  static async addOrganization(data) {
    const result = await db.transaction(async (tr) => {
      return await Organization.create(data, {
        transaction: tr,
      });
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

  static async getAllOrganization(name = null, page = 1, limit = 10) {
    const whereClause = {
      deletedAt: null,
    };

    if (name) {
      whereClause.name = {
        [Op.iLike]: `%${name}%`,
      };
    }
    const offset = (page - 1) * limit;
    const { count, rows } = await Organization.findAndCountAll({
      where: whereClause,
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

  static async findOrganizationByCode(code) {
    return await Organization.findOne({ where: { code } });
  }

  static async findOrganizationBySatuSehatID(satu_sehat_id) {
    return await Organization.findOne({
      where: { satu_sehat_id },
    });
  }

  static async findOrganizationByUuid(uuid) {
    return await Organization.findOne({ where: { uuid } });
  }

  static async findOrganizationByName(name) {
    return await Organization.findOne({
      where: { name: { [Op.like]: `%${name}%` } },
    });
  }

  static async updateOrganization(organization, data) {
    const result = await db.transaction(async (tr) => {
      return await organization.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        {
          transaction: tr,
        }
      );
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

  static async deleteOrganization(organization) {
    const result = await db.transaction(async (tr) => {
      return await organization.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
    return result;
  }
}
