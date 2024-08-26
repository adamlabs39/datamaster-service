import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Ruangan from "../models/ruangan-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import ConflictException from "../errors/conflict-exception.js";

export default class RuanganRepository {
  // Create a new Ruangan
  static async addRuangan(data) {
    const result = await db.transaction(async (tr) => {
      await this.findRuanganByCode(data.code);
      const ruangan = await Ruangan.create(data, { transaction: tr });
      return ruangan;
    });
    return result;
  }

  // Get all Ruangan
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

  static async getAllRuanganAktif() {
    return await Ruangan.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  // Find a Ruangan by UUID
  static async findRuangan(uuid) {
    const ruangan = await Ruangan.findOne({ where: { uuid } });
    if (!ruangan) {
      throw new NotFoundException();
    }
    return ruangan;
  }

  // Find a Ruangan by code
  static async findRuanganByCode(code) {
    const ruangan = await Ruangan.findOne({ where: { code: code } });
    if (ruangan) {
      throw new ConflictException();
    }

    return !ruangan;
  }

  // Update a Ruangan by UUID
  static async updateRuangan(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const ruangan = await this.findRuangan(uuid);
      if (data.code) {
        if (data.code != ruangan.code) {
          await this.findRuanganByCode(data.code);
        }
      }
      const updatedRuangan = await ruangan.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedRuangan;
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

  // Delete a Ruangan by UUID
  static async deleteRuangan(uuid) {
    const ruangan = await this.findRuangan(uuid);
    await ruangan.update(
      {
        deletedAt: Math.floor(Date.now() / 1000),
      },
      { transaction: tr }
    );
    return true;
  }
}
