import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Penjamin from "../models/penjamin-model.js";

export default class PenjaminRepository {
  static async addPenjamin(data) {
    const result = await db.transaction(async (tr) => {
      return await Penjamin.create(data, { transaction: tr });
    });
    return result;
  }

  static async findPenjaminByCode(code) {
    return await Penjamin.findOne({ where: { code: code } });
  }

  static async getAllPenjaminAktif() {
    return await Penjamin.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async getAllPenjaminByUuids(allPenjaminUuids) {
    return await Penjamin.findAll({
      where: { uuid: Array.from(allPenjaminUuids) },
      attributes: ["uuid", "name"],
    });
  }

  static async getAllPenjamin(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Penjamin.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      penjaminList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async findPenjaminById(uuid) {
    return await Penjamin.findOne({ where: { uuid } });
  }

  static async exportPenjamin() {
    return await Penjamin.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async updatePenjamin(penjamin, data) {
    const result = await db.transaction(async (tr) => {
      const updatedPenjamin = await penjamin.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        {
          transaction: tr,
        }
      );
      return updatedPenjamin;
    });
    return result;
  }

  static async searchPenjamin(query, page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Penjamin.findAndCountAll({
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
      penjaminList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async deletePenjamin(penjamin) {
    const result = await db.transaction(async (tr) => {
      await penjamin.update(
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
