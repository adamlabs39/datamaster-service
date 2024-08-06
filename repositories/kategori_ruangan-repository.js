import { Sequelize } from "sequelize";
import db from "../config/database.js";
import KategoriRuangan from "../models/kategori_ruangan-model.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class KategoriRuanganRepository {
  // Create a new KategoriRuangan
  static async addKategoriRuangan(data) {
    const result = await db.transaction(async (tr) => {
      const kategoriRuangan = await KategoriRuangan.create(data, {
        transaction: tr,
      });
      return kategoriRuangan;
    });
    return result;
  }

  // Get all KategoriRuangan
  static async getAllKategoriRuangan() {
    const kategoriRuanganList = await KategoriRuangan.findAll({
      where: {
        deletedAt: null,
      },
    });
    return kategoriRuanganList;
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

  // Update a KategoriRuangan by UUID
  static async updateKategoriRuangan(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const kategoriRuangan = await this.findKategoriRuangan(uuid);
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

  static async searchKategoriRuangan(query) {
    const kategoriRuangan = await KategoriRuangan.findAll({
      where: {
        name: {
          [Sequelize.Op.iLike]: `%${query}%`,
        },
        deletedAt: null,
      },
    });
    return kategoriRuangan;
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
