import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import ICD9 from "../models/icd9-model.js";

export default class ICD9Repository {
  static async addICD9(data) {
    const result = await db.transaction(async (tr) => {
      return await ICD9.create(data, { transaction: tr });
    });

    return result;
  }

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

  static async findICD9ById(uuid) {
    return await ICD9.findOne({ where: { uuid } });
  }

  static async findICD9ByCode(code) {
    return await ICD9.findOne({ where: { code: code } });
  }

  static async updateICD9(icd9, data) {
    const result = await db.transaction(async (tr) => {
      return await icd9.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });

    return result;
  }

  static async deleteICD9(icd9) {
    const result = await db.transaction(async (tr) => {
      return await icd9.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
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
