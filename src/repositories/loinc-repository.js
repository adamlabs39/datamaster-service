import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import LOINC from "../models/loinc-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import ConflictException from "../errors/conflict-exception.js";

export default class LOINCRepository {
  // Create a new LOINC
  static async addLOINC(data) {
    const result = await db.transaction(async (tr) => {
      await this.findLOINCByCode(data.code);
      const loinc = await LOINC.create(data, { transaction: tr });
      return loinc;
    });

    return result;
  }

  // Get all LOINC
  static async getAllLOINC(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await LOINC.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      loincList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a LOINC by UUID
  static async findLOINC(uuid) {
    const loinc = await LOINC.findOne({ where: { uuid } });
    if (!loinc) {
      throw new NotFoundException();
    }
    return loinc;
  }

  // Find a LOINC by code
  static async findLOINCByCode(code) {
    const loinc = await LOINC.findOne({ where: { code: code } });
    if (loinc) {
      throw new ConflictException();
    }

    return !loinc;
  }

  // Update a LOINC by UUID
  static async updateLOINC(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const loinc = await this.findLOINC(uuid);

      if (data.loinc) {
        if (data.code != loinc.code) {
          await this.findLOINCByCode(data.code);
        }
      }

      const updatedLOINC = await loinc.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedLOINC;
    });

    return result;
  }

  // Delete a LOINC by UUID
  static async deleteLOINC(uuid) {
    const result = await db.transaction(async (tr) => {
      const loinc = await this.findLOINC(uuid);
      await loinc.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
      return true;
    });

    return result;
  }

  static async exportLOINC() {
    return await LOINC.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importLOINC(data) {
    // proses input to db
    return true;
  }

  static async getAllLOINCAktif() {
    return await LOINC.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async searchLOINC(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await LOINC.findAndCountAll({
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
      loincList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }
}
