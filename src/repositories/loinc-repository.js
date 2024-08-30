import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import LOINC from "../models/loinc-model.js";

export default class LOINCRepository {
  static async addLOINC(data) {
    const result = await db.transaction(async (tr) => {
      return await LOINC.create(data, { transaction: tr });
    });

    return result;
  }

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

  static async findLOINCById(uuid) {
    return await LOINC.findOne({ where: { uuid } });
  }

  static async findLOINCByCode(code) {
    return await LOINC.findOne({ where: { code: code } });
  }

  static async updateLOINC(loinc, data) {
    const result = await db.transaction(async (tr) => {
      const updatedLOINC = await loinc.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedLOINC;
    });

    return result;
  }

  static async deleteLOINC(loinc) {
    const result = await db.transaction(async (tr) => {
      return await loinc.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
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
