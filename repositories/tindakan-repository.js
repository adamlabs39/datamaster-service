import { Sequelize } from "sequelize";
import Tindakan from "../models/tindakan-model.js";
import db from "../config/database.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class TindakanRepository {
  // Create a new Tindakan
  static async addTindakan(data) {
    const result = await db.transaction(async (tr) => {
      const tindakan = await Tindakan.create(data, { transaction: tr });
      return tindakan;
    });
    return result;
  }

  // Get all Tindakan
  static async getAllTindakan() {
    const tindakanList = await Tindakan.findAll({
      where: {
        deletedAt: null,
      },
    });
    return tindakanList;
  }

  // Find a Tindakan by UUID
  static async findTindakan(uuid) {
    const tindakan = await Tindakan.findOne({ where: { uuid } });
    if (!tindakan) {
      throw new NotFoundException(`Tindakan with UUID ${uuid} not found`, 404);
    }
    return tindakan;
  }

  // Update a Tindakan by UUID
  static async updateTindakan(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const tindakan = await this.findTindakan(uuid);
      const updatedTindakan = await tindakan.update(
        data,
        {
          updatedAt: Math.floor(Date.now() / 1000),
        },
        {
          transaction: tr,
        }
      );
      return updatedTindakan;
    });
    return result;
  }

  static async searchTindakan(query) {
    const tindakan = await Tindakan.findAll({
      where: {
        name: {
          [Sequelize.Op.iLike]: `%${query}%`,
        },
        deletedAt: null,
      },
    });
    return tindakan;
  }

  // Delete a Tindakan by UUID
  static async deleteTindakan(uuid) {
    const result = await db.transaction(async (tr) => {
      const tindakan = await this.findTindakan(uuid);
      await tindakan.update(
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
