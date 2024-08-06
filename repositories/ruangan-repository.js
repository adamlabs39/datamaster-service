import { Sequelize } from "sequelize";
import db from "../config/database.js";
import Ruangan from "../models/ruangan-model.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class RuanganRepository {
  // Create a new Ruangan
  static async addRuangan(data) {
    const result = await db.transaction(async (tr) => {
      const ruangan = await Ruangan.create(data, { transaction: tr });
      return ruangan;
    });
    return result;
  }

  // Get all Ruangan
  static async getAllRuangan() {
    const ruanganList = await Ruangan.findAll({
      where: {
        deletedAt: null,
      },
    });
    return ruanganList;
  }

  // Find a Ruangan by UUID
  static async findRuangan(uuid) {
    const ruangan = await Ruangan.findOne({ where: { uuid } });
    if (!ruangan) {
      throw new NotFoundException(`Ruangan with UUID ${uuid} not found`, 404);
    }
    return ruangan;
  }

  // Update a Ruangan by UUID
  static async updateRuangan(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const ruangan = await this.findRuangan(uuid);
      const updatedRuangan = await ruangan.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedRuangan;
    });
    return result;
  }

  static async searchRuangan(query) {
    const ruangan = await Ruangan.findAll({
      where: {
        name: {
          [Sequelize.Op.iLike]: `%${query}%`,
        },
        deletedAt: null,
      },
    });
    return ruangan;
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
