import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import SNOMED from "../models/snomed-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";

export default class SNOMEDRepository {
  // Create a new SNOMED
  static async addSNOMED(data) {
    const result = await db.transaction(async (tr) => {
      await this.findSNOMEDByCode(data.code);
      const snomed = await SNOMED.create(data, { transaction: tr });
      return snomed;
    });

    return result;
  }

  static async getAllSNOMEDAktif() {
    return await SNOMED.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportSNOMED() {
    return await SNOMED.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importSNOMED(data) {
    // proses input to db
    return true;
  }

  // Get all SNOMED
  static async getAllSNOMED(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await SNOMED.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      snomedList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a SNOMED by UUID
  static async findSNOMED(uuid) {
    const snomed = await SNOMED.findOne({ where: { uuid } });
    if (!snomed) {
      throw new NotFoundException();
    }
    return snomed;
  }

  // Find a SNOMED by code
  static async findSNOMEDByCode(code) {
    const snomed = await SNOMED.findOne({ where: { code: code } });
    if (snomed) {
      throw new DatabaseException(`Code SNOMED sudah terdaftar`, 409);
    }

    return !snomed;
  }

  // Update a SNOMED by UUID
  static async updateSNOMED(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const snomed = await this.findSNOMED(uuid);
      if (data.code) {
        if (data.code != snomed.code) {
          await this.findSNOMEDByCode(data.code);
        }
      }
      const updatedSNOMED = await snomed.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedSNOMED;
    });

    return result;
  }

  // Delete a SNOMED by UUID
  static async deleteSNOMED(uuid) {
    const result = await db.transaction(async (tr) => {
      const snomed = await this.findSNOMED(uuid);
      await snomed.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
      return true;
    });

    return result;
  }

  static async searchSNOMED(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await SNOMED.findAndCountAll({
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
      snomedList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }
}
