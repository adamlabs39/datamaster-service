import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Ruangan from "../models/ruangan-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import ConflictException from "../errors/conflict-exception.js";

export default class RuanganRepository {
  static async addRuangan(data) {
    const result = await db.transaction(async (tr) => {
      return await Ruangan.create(data, { transaction: tr });
    });
    return result;
  }

  static async getAllRuangan(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Ruangan.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      ruanganList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllRuanganByUuids(allRuanganUuids) {
    return await Ruangan.findAll({
      where: { uuid: Array.from(allRuanganUuids) },
      attributes: ["uuid", "name", "kelas_ruangan", "kategori_ruangan_uuid"],
    });
  }

  static async getAllRuanganAktif() {
    return await Ruangan.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async findRuanganById(uuid) {
    return await Ruangan.findOne({ where: { uuid } });
  }

  static async findRuanganByCode(code) {
    return await Ruangan.findOne({ where: { code: code } });
  }

  static async updateRuangan(ruangan, data) {
    const result = await db.transaction(async (tr) => {
      return await ruangan.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });
    return result;
  }

  static async exportRuangan() {
    return await Ruangan.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async searchRuangan(
    query,
    page,
    limit,
    kategori_ruangan_uuid,
    kelas_ruangan
  ) {
    const offset = (page - 1) * limit;
    const deletedAt = null;

    let condition = {};

    if (query) {
      condition.name = {
        [Sequelize.Op.iLike]: `%${query}%`,
      };
    }

    if (kategori_ruangan_uuid) {
      condition.kategori_ruangan_uuid = kategori_ruangan_uuid;
    }

    if (kelas_ruangan) {
      condition.kelas_ruangan = kelas_ruangan;
    }

    const { count, rows } = await Ruangan.findAndCountAll({
      where: { ...condition, deletedAt },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      ruanganList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async deleteRuangan(ruangan) {
    return await ruangan.update(
      {
        deletedAt: Math.floor(Date.now() / 1000),
      },
      { transaction: tr }
    );
  }
}
