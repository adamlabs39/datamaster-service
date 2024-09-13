import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Gigi from "../models/gigi-model.js";

export default class GigiRepository {
  static async addGigi(data) {
    const result = await db.transaction(async (tr) => {
      return await Gigi.create(data, { transaction: tr });
    });

    return result;
  }

  static async getAllGigi(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Gigi.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      gigiList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async findGigiByUuid(uuid) {
    return await Gigi.findOne({ where: { uuid } });
  }

  static async findGigiByCode(code) {
    return await Gigi.findOne({ where: { code: code } });
  }

  static async findGigiByDisplay(display) {
    return await Gigi.findOne({ where: { display } });
  }

  static async findGigiByName(name) {
    return await Gigi.findOne({ where: { name } });
  }

  static async updateGigi(gigi, data) {
    const result = await db.transaction(async (tr) => {
      return await gigi.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });

    return result;
  }

  static async deleteGigi(gigi) {
    const result = await db.transaction(async (tr) => {
      return await gigi.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });

    return result;
  }

  static async getAllGigiAktif() {
    return await Gigi.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportGigi() {
    return await Gigi.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async searchGigi(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Gigi.findAndCountAll({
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
      gigiList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }
}
