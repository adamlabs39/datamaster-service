import { Sequelize } from "sequelize";
import db from "../config/database.js";
import Lokasi from "../models/lokasi-model.js";

export default class LokasiRepository {
  // Create a new Lokasi
  static async addLokasi(data) {
    try {
      const result = await db.transaction(async (tr) => {
        const lokasi = await Lokasi.create(data, { transaction: tr });
        return lokasi;
      });
      return result;
    } catch (error) {
      throw new Error("Error while creating lokasi: " + error.message);
    }
  }

  // Get all Lokasi
  static async getAllLokasi() {
    try {
      const lokasiList = await Lokasi.findAll({
        where: {
          deletedAt: null,
        },
      });
      return lokasiList;
    } catch (error) {
      throw new Error("Error while retrieving lokasi: " + error.message);
    }
  }

  // Find a Lokasi by UUID
  static async findLokasi(uuid) {
    try {
      const lokasi = await Lokasi.findOne({ where: { uuid } });
      if (!lokasi) {
        throw new Error("LSokasi not found");
      }
      return lokasi;
    } catch (error) {
      throw new Error("Error while finding lokasi: " + error.message);
    }
  }

  // Update a Lokasi by UUID
  static async updateLokasi(uuid, data) {
    try {
      const result = await db.transaction(async (tr) => {
        const lokasi = await this.findLokasi(uuid);
        const updatedLokasi = await lokasi.update(data, { transaction: tr });
        return updatedLokasi;
      });
      return result;
    } catch (error) {
      throw new Error("Error while updating lokasi: " + error.message);
    }
  }

  static async searchLokasi(query) {
    try {
      const lokasi = await Lokasi.findAll({
        where: {
          name: {
            [Sequelize.Op.iLike]: `%${query}%`,
          },
          deletedAt: null,
        },
      });
      return lokasi;
    } catch (error) {
      throw new Error("Error while searching Lokasi: " + error.message);
    }
  }

  // Delete a Lokasi by UUID
  static async deleteLokasi(uuid) {
    try {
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
    } catch (error) {
      throw new Error("Error while deleting lokasi: " + error.message);
    }
  }
}
