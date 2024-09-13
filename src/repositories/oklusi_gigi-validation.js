import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import OklusiGigi from "../models/oklusi_gigi-model.js";

export default class OklusiGigiRepository {
  static async addOklusiGigi(data) {
    const result = await db.transaction(async (tr) => {
      return await OklusiGigi.create(data, { transaction: tr });
    });

    return result;
  }

  static async getAllOklusiGigi(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await OklusiGigi.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      oklusiGigiList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async findOklusiGigiByUuid(uuid) {
    return await OklusiGigi.findOne({ where: { uuid } });
  }

  static async findOklusiGigiByCode(code) {
    return await OklusiGigi.findOne({ where: { code: code } });
  }

  static async findOklusiGigiByDisplay(display) {
    return await OklusiGigi.findOne({ where: { display } });
  }

  static async findOklusiGigiByName(name) {
    return await OklusiGigi.findOne({ where: { name } });
  }

  static async updateOklusiGigi(OklusiGigi, data) {
    const result = await db.transaction(async (tr) => {
      return await OklusiGigi.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });

    return result;
  }

  static async deleteOklusiGigi(oklusiGigi) {
    const result = await db.transaction(async (tr) => {
      return await oklusiGigi.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });

    return result;
  }

  static async getAllOklusiGigiAktif() {
    return await OklusiGigi.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportOklusiGigi() {
    return await OklusiGigi.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async searchOklusiGigi(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await OklusiGigi.findAndCountAll({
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
      oklusiGigiList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }
}
