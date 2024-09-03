import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Surat from "../models/surat-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import ConflictException from "../errors/conflict-exception.js";

export default class SuratRepository {
  static async addSurat(data) {
    const result = await db.transaction(async (tr) => {
      return await Surat.create(data, { transaction: tr });
    });
    return result;
  }

  static async findSuratByCode(code) {
    return await Surat.findOne({ where: { code: code } });
  }

  static async getAllSurat(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Surat.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      suratList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllSuratAktif() {
    return await Surat.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async findSuratById(uuid) {
    return await Surat.findOne({ where: { uuid } });
  }

  static async updateSurat(surat, data) {
    const result = await db.transaction(async (tr) => {
      return await surat.update(
        data,
        {
          updatedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });

    return result;
  }

  static async searchSurat(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Surat.findAndCountAll({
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
      suratList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async exportSurat() {
    return await Surat.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async deleteSurat(surat) {
    const result = await db.transaction(async (tr) => {
      return await surat.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
    return result;
  }
}
