import { Sequelize } from "sequelize";
import Tindakan from "../models/tindakan-model.js";
import db from "../configurations/database.js";

export default class TindakanRepository {
  static async addTindakan(data) {
    const result = await db.transaction(async (tr) => {
      const tindakan = await Tindakan.create(data, { transaction: tr });
      return tindakan;
    });
    return result;
  }

  static async getAllTindakan(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Tindakan.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      tindakanList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllTindakanAktif() {
    return await Tindakan.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async getAllTindakanByUuids(tindakanUuids) {
    return await Tindakan.findAll({
      where: { uuid: Array.from(tindakanUuids) },
      attributes: ["uuid", "name"],
    });
  }

  static async exportTindakan() {
    return await Tindakan.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async findTindakanById(uuid) {
    return await Tindakan.findOne({ where: { uuid } });
  }

  static async findTindakanByCode(code) {
    return await Tindakan.findOne({ where: { code } });
  }

  static async updateTindakan(tindakan, data) {
    const result = await db.transaction(async (tr) => {
      const updatedTindakan = await tindakan.update(
        data,
        {
          updatedAt: Math.floor(Date.now() / 1000),
        },
        {
          transaction: tr,
        }
      );
      return updatedTindakan;
    });
    return result;
  }

  static async searchTindakan(query, page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Tindakan.findAndCountAll({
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
      tindakanList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async deleteTindakan(tindakan) {
    const result = await db.transaction(async (tr) => {
      return await tindakan.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
    return result;
  }
}
