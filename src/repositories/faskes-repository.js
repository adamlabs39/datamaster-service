import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Faskes from "../models/faskes-model.js";

export default class FaskesRepository {
  static async addFaskes(data) {
    const result = await db.transaction(async (tr) => {
      const faskes = await Faskes.create(data, { transaction: tr });
      return faskes;
    });

    return result;
  }

  static async findFaskesByCode(code) {
    return await Faskes.findOne({ where: { code: code } });
  }

  static async getAllFaskesAktif() {
    return await Faskes.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportFaskes() {
    return await Faskes.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async getAllFaskes(page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Faskes.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      faskesList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async findFaskesById(uuid) {
    return await Faskes.findOne({ where: { uuid } });
  }

  static async updateFaskes(faskes, data) {
    const result = await db.transaction(async (tr) => {
      const updatedFaskes = await faskes.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedFaskes;
    });
    return result;
  }

  static async deleteFaskes(faskes) {
    const result = await db.transaction(async (tr) => {
      await faskes.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
      return true;
    });

    return result;
  }

  static async restoreFaskes(uuid) {
    const result = await db.transaction(async (tr) => {
      return true;
    });

    return result;
  }

  static async searchFaskes(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Faskes.findAndCountAll({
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
      faskesList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }
}
