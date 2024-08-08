import { Sequelize } from "sequelize";
import db from "../config/database.js";
import Organization from "../models/organization-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";

export default class OrganizationRepository {
  // Create a new Organization
  static async addOrganization(data) {
    const result = await db.transaction(async (tr) => {
      await this.checkEmailOrganization(data.email);

      const organization = await Organization.create(data, {
        transaction: tr,
      });
      return organization;
    });
    return result;
  }

  // Get all Organization
  static async getAllOrganization(page = 1, limit = 10) {
    // Konversi page dan limit ke number
    page = Number(page);
    limit = Number(limit);

    // Pengecekan validitas limit
    if (isNaN(limit) || !Number.isFinite(limit) || limit <= 0) {
      // Jika limit tidak valid, ambil semua data
      const { count, rows } = await Organization.findAndCountAll({
        where: {
          deletedAt: null,
        },
        order: [["createdAt", "DESC"]],
      });

      return {
        totalItems: count,
        organizationList: rows,
        currentPage: 1,
        paginationInfo: {
          currentPage: 1,
          totalPages: 1,
          limit: count,
        },
      };
    }

    // Jika limit valid, lakukan paginasi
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
  static async checkEmailOrganization(email) {
    const checkEmail = await Organization.findOne({ where: { email: email } });
    if (checkEmail) {
      throw new DatabaseException(`Email sudah terdaftar`, 409);
    }

    return !checkEmail;

    // return organization;
  }

  // Find a Organization by UUID
  static async findOrganization(uuid) {
    const organization = await Organization.findOne({ where: { uuid } });
    if (!organization) {
      throw new NotFoundException(
        `Organization with UUID ${uuid} not found`,
        404
      );
    }
    return organization;
  }

  // Update a Organization by UUID
  static async updateOrganization(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const organization = await this.findOrganization(uuid);
      if (data.email) {
        await this.checkEmailOrganization(data.email);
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

  static async searchOrganization(query, page = 1, limit = 10) {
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
