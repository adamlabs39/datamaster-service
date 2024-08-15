import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import KategoriRuangan from "../models/kategori_ruangan-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";

export default class KategoriRuanganRepository {
  // Create a new KategoriRuangan
  static async addKategoriRuangan(data) {
    const result = await db.transaction(async (tr) => {
      await this.findKategoriRuanganByCode(data.code);
      const kategoriRuangan = await KategoriRuangan.create(data, {
        transaction: tr,
      });
      return kategoriRuangan;
    });
    return result;
  }

  // Get all KategoriRuangan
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

  static async exportKategoriRuangan() {
    return await KategoriRuangan.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importKategoriRuangan(data) {
    // proses input to db
    return true;
  }

  static async getAllKategoriRuanganAktif() {
    return await KategoriRuangan.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  // Find a KategoriRuangan by UUID
  static async findKategoriRuangan(uuid) {
    const kategoriRuangan = await KategoriRuangan.findOne({
      where: { uuid },
    });
    if (!kategoriRuangan) {
      throw new NotFoundException(
        `Kategori Ruangan with UUID ${uuid} not found`,
        404
      );
    }
    return kategoriRuangan;
  }

  // Find a KategoriRuangan by code
  static async findKategoriRuanganByCode(code) {
    const kategoriRuangan = await KategoriRuangan.findOne({
      where: { code: code },
    });
    if (kategoriRuangan) {
      throw new DatabaseException(`Kategori Ruangan sudah terdaftar`, 409);
    }
    return !kategoriRuangan;
  }

  // Update a KategoriRuangan by UUID
  static async updateKategoriRuangan(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const kategoriRuangan = await this.findKategoriRuangan(uuid);
      if (data.code) {
        await this.findKategoriRuanganByCode(data.code);
      }
      const updatedKategoriRuangan = await kategoriRuangan.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        {
          transaction: tr,
        }
      );
      return updatedKategoriRuangan;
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

  // Delete a KategoriRuangan by UUID
  static async deleteKategoriRuangan(uuid) {
    const result = await db.transaction(async (tr) => {
      const kategoriRuangan = await this.findKategoriRuangan(uuid);
      await kategoriRuangan.update(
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
