import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import KategoriRuangan from "../models/kategori_ruangan-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import ConflictException from "../errors/conflict-exception.js";

export default class KategoriRuanganRepository {
  static async addKategoriRuangan(data) {
    const result = await db.transaction(async (tr) => {
      return await KategoriRuangan.create(data, {
        transaction: tr,
      });
    });
    return result;
  }

  static async getAllKategoriRuangan(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await KategoriRuangan.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      kategoriRuanganList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllKategoriRuanganByUuids(uuids) {
    return await KategoriRuangan.findAll({
      where: { uuid: Array.from(uuids) },
      attributes: ["uuid", "name"],
    });
  }

  static async exportKategoriRuangan() {
    return await KategoriRuangan.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async getAllKategoriRuanganAktif() {
    return await KategoriRuangan.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async findKategoriRuanganById(uuid) {
    return await KategoriRuangan.findOne({
      where: { uuid },
    });
  }

  static async findKategoriRuanganByCode(code) {
    return await KategoriRuangan.findOne({
      where: { code: code },
    });
  }

  static async updateKategoriRuangan(kategoriRuangan, data) {
    const result = await db.transaction(async (tr) => {
      return await kategoriRuangan.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        {
          transaction: tr,
        }
      );
    });
    return result;
  }

  static async searchKategoriRuangan(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await KategoriRuangan.findAndCountAll({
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
      kategoriRuanganList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async deleteKategoriRuangan(kategoriRuangan) {
    const result = await db.transaction(async (tr) => {
      return await kategoriRuangan.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
    return result;
  }
}
