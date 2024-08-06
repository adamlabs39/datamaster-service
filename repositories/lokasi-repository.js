import { Sequelize } from "sequelize";
import db from "../config/database.js";
import Lokasi from "../models/lokasi-model.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class LokasiRepository {
  // Create a new Lokasi
  static async addLokasi(data) {
    const result = await db.transaction(async (tr) => {
      const lokasi = await Lokasi.create(data, { transaction: tr });
      return lokasi;
    });
    return result;
  }

  // Get all Lokasi
  static async getAllLokasi() {
    const lokasiList = await Lokasi.findAll({
      where: {
        deletedAt: null,
      },
    });
    return lokasiList;
  }

  // Find a Lokasi by UUID
  static async findLokasi(uuid) {
    const lokasi = await Lokasi.findOne({ where: { uuid } });
    if (!lokasi) {
      throw new NotFoundException(`Lokasi with UUID ${uuid} not found`, 404);
    }
    return lokasi;
  }

  // Update a Lokasi by UUID
  static async updateLokasi(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const lokasi = await this.findLokasi(uuid);
      const updatedLokasi = await lokasi.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedLokasi;
    });
    return result;
  }

  static async searchLokasi(query) {
    const lokasi = await Lokasi.findAll({
      where: {
        name: {
          [Sequelize.Op.iLike]: `%${query}%`,
        },
        deletedAt: null,
      },
    });
    return lokasi;
  }

  // Delete a Lokasi by UUID
  static async deleteLokasi(uuid) {
    const result = await db.transaction(async (tr) => {
      const lokasi = await this.findLokasi(uuid);
      await lokasi.update(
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
