import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import KategoriGigi from "../models/kategori_gigi-model.js";

export default class KategoriGigiRepository {
  static async addKategoriGigi(data) {
    const result = await db.transaction(async (tr) => {
      return await KategoriGigi.create(data, { transaction: tr });
    });

    return result;
  }

  static async getAllKategoriGigi(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await KategoriGigi.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      kategoriGigiList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async findKategoriGigiNameByUuid(uuid) {
    return await KategoriGigi.findOne({
      where: { uuid },
      attributes: ["name"],
    });
  }

  static async findKategoriGigiByUuid(uuid) {
    return await KategoriGigi.findOne({ where: { uuid } });
  }

  static async findKategoriGigiByCode(code) {
    return await KategoriGigi.findOne({ where: { code: code } });
  }

  static async findKategoriGigiByDisplay(display) {
    return await KategoriGigi.findOne({ where: { display } });
  }

  static async findKategoriGigiByName(name) {
    return await KategoriGigi.findOne({ where: { name } });
  }

  static async updateKategoriGigi(kategoriGigi, data) {
    const result = await db.transaction(async (tr) => {
      return await kategoriGigi.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });

    return result;
  }

  static async deleteKategoriGigi(kategoriGigi) {
    const result = await db.transaction(async (tr) => {
      return await kategoriGigi.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });

    return result;
  }

  static async getAllKategoriGigiAktif() {
    return await KategoriGigi.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportKategoriGigi() {
    return await KategoriGigi.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async searchKategoriGigi(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await KategoriGigi.findAndCountAll({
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
      kategoriGigiList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }
}
