import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import ICD9 from "../models/icd9-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";

export default class ICD9Repository {
  // Create a new ICD9
  static async addICD9(data) {
    const result = await db.transaction(async (tr) => {
      await this.findICD9ByCode(data.code);
      const icd9 = await ICD9.create(data, { transaction: tr });
      return icd9;
    });

    return result;
  }

  // Get all ICD9
  static async getAllICD9(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await ICD9.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      icd9List: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a ICD9 by UUID
  static async findICD9(uuid) {
    const icd9 = await ICD9.findOne({ where: { uuid } });
    if (!icd9) {
      throw new NotFoundException();
    }
    return icd9;
  }

  // Find a ICD9 by code
  static async findICD9ByCode(code) {
    const icd9 = await ICD9.findOne({ where: { code: code } });
    if (icd9) {
      throw new DatabaseException(
        `Data sudah ada atau konflik dengan aturan unik`,
        409
      );
    }

    return !ICD9;
  }

  static async updateICD9(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const icd9 = await this.findICD9(uuid);

      if (data.code) {
        if (data.code != icd9.code) {
          await this.findICD9ByCode(data.code);
        }
      }

      const updatedIcd9 = await icd9.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedIcd9;
    });

    return result;
  }

  // Delete a ICD9 by UUID
  static async deleteICD9(uuid) {
    const result = await db.transaction(async (tr) => {
      const icd9 = await this.findICD9(uuid);
      await icd9.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
      return true;
    });

    return result;
  }

  static async getAllICD9Aktif() {
    return await ICD9.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportICD9() {
    return await ICD9.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importICD9(data) {
    // proses input to db
    return true;
  }

  static async searchICD9(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await ICD9.findAndCountAll({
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
      icd9List: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }
}
