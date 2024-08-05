import { Sequelize } from "sequelize";
import db from "../config/database.js";
import Ruangan from "../models/ruangan-model.js";

export default class RuanganRepository {
  // Create a new Ruangan
  static async addRuangan(data) {
    try {
      const result = await db.transaction(async (tr) => {
        const ruangan = await Ruangan.create(data, { transaction: tr });
        return ruangan;
      });
      return result;
    } catch (error) {
      throw new Error("Error while creating Ruangan: " + error.message);
    }
  }

  // Get all Ruangan
  static async getAllRuangan() {
    try {
      const ruanganList = await Ruangan.findAll({
        where: {
          deletedAt: null,
        },
      });
      return ruanganList;
    } catch (error) {
      throw new Error("Error while retrieving Ruangan: " + error.message);
    }
  }

  // Find a Ruangan by UUID
  static async findRuangan(uuid) {
    try {
      const ruangan = await Ruangan.findOne({ where: { uuid } });
      if (!ruangan) {
        throw new Error("Ruangan not found");
      }
      return ruangan;
    } catch (error) {
      throw new Error("Error while finding Ruangan: " + error.message);
    }
  }

  // Update a Ruangan by UUID
  static async updateRuangan(uuid, data) {
    try {
      const result = await db.transaction(async (tr) => {
        const ruangan = await this.findRuangan(uuid);
        const updatedRuangan = await ruangan.update(data, { transaction: tr });
        return updatedRuangan;
      });
      return result;
    } catch (error) {
      throw new Error("Error while updating Ruangan: " + error.message);
    }
  }

  static async searchRuangan(query) {
    try {
      const ruangan = await Ruangan.findAll({
        where: {
          name: {
            [Sequelize.Op.iLike]: `%${query}%`,
          },
          deletedAt: null,
        },
      });
      return ruangan;
    } catch (error) {
      throw new Error("Error while searching Ruangan: " + error.message);
    }
  }

  // Delete a Ruangan by UUID
  static async deleteRuangan(uuid) {
    try {
      const ruangan = await this.findRuangan(uuid);
      await ruangan.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
      return true;
    } catch (error) {
      throw new Error("Error while deleting Ruangan: " + error.message);
    }
  }
}
