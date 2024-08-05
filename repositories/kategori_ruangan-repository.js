import { Sequelize } from "sequelize";
import db from "../config/database.js";
import KategoriRuangan from "../models/kategori_ruangan-model.js";

export default class KategoriRuanganRepository {
  // Create a new KategoriRuangan
  static async addKategoriRuangan(data) {
    try {
      const result = await db.transaction(async (tr) => {
        const kategoriRuangan = await KategoriRuangan.create(data, {
          transaction: tr,
        });
        return kategoriRuangan;
      });
      return result;
    } catch (error) {
      throw new Error("Error while creating KategoriRuangan: " + error.message);
    }
  }

  // Get all KategoriRuangan
  static async getAllKategoriRuangan() {
    try {
      const kategoriRuanganList = await KategoriRuangan.findAll({
        where: {
          deletedAt: null,
        },
      });
      return kategoriRuanganList;
    } catch (error) {
      throw new Error(
        "Error while retrieving KategoriRuangan: " + error.message
      );
    }
  }

  // Find a KategoriRuangan by UUID
  static async findKategoriRuangan(uuid) {
    try {
      const kategoriRuangan = await KategoriRuangan.findOne({
        where: { uuid },
      });
      if (!kategoriRuangan) {
        throw new Error("KategoriRuangan not found");
      }
      return kategoriRuangan;
    } catch (error) {
      throw new Error("Error while finding KategoriRuangan: " + error.message);
    }
  }

  // Update a KategoriRuangan by UUID
  static async updateKategoriRuangan(uuid, data) {
    try {
      const result = await db.transaction(async (tr) => {
        const kategoriRuangan = await this.findKategoriRuangan(uuid);
        const updatedKategoriRuangan = await kategoriRuangan.update(data, {
          transaction: tr,
        });
        return updatedKategoriRuangan;
      });
      return result;
    } catch (error) {
      throw new Error("Error while updating KategoriRuangan: " + error.message);
    }
  }

  static async searchKategoriRuangan(query) {
    try {
      const kategoriRuangan = await KategoriRuangan.findAll({
        where: {
          name: {
            [Sequelize.Op.iLike]: `%${query}%`,
          },
          deletedAt: null,
        },
      });
      return kategoriRuangan;
    } catch (error) {
      throw new Error(
        "Error while searching Kategori Ruangan: " + error.message
      );
    }
  }

  // Delete a KategoriRuangan by UUID
  static async deleteKategoriRuangan(uuid) {
    try {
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
    } catch (error) {
      throw new Error("Error while deleting KategoriRuangan: " + error.message);
    }
  }
}
