import { Sequelize } from "sequelize";
import Tindakan from "../models/tindakan-model.js";
import db from "../config/database.js";

export default class TindakanRepository {
  // Create a new Tindakan
  static async addTindakan(data) {
    try {
      const result = await db.transaction(async (tr) => {
        const tindakan = await Tindakan.create(data, { transaction: tr });
        return tindakan;
      });
      return result;
    } catch (error) {
      throw new Error("Error while creating tindakan: " + error.message);
    }
  }

  // Get all Tindakan
  static async getAllTindakan() {
    try {
      const tindakanList = await Tindakan.findAll({
        where: {
          deletedAt: null,
        },
      });
      return tindakanList;
    } catch (error) {
      throw new Error("Error while retrieving tindakan: " + error.message);
    }
  }

  // Find a Tindakan by UUID
  static async findTindakan(uuid) {
    try {
      const tindakan = await Tindakan.findOne({ where: { uuid } });
      if (!tindakan) {
        throw new Error("Tindakan not found");
      }
      return tindakan;
    } catch (error) {
      throw new Error("Error while finding tindakan: " + error.message);
    }
  }

  // Update a Tindakan by UUID
  static async updateTindakan(uuid, data) {
    try {
      const result = await db.transaction(async (tr) => {
        const tindakan = await this.findTindakan(uuid);
        const updatedTindakan = await tindakan.update(data, {
          transaction: tr,
        });
        return updatedTindakan;
      });
      return result;
    } catch (error) {
      throw new Error("Error while updating tindakan: " + error.message);
    }
  }

  static async searchTindakan(query) {
    try {
      const tindakan = await Tindakan.findAll({
        where: {
          name: {
            [Sequelize.Op.iLike]: `%${query}%`,
          },
          deletedAt: null,
        },
      });
      return tindakan;
    } catch (error) {
      throw new Error("Error while searching Tindakan: " + error.message);
    }
  }

  // Delete a Tindakan by UUID
  static async deleteTindakan(uuid) {
    try {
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
    } catch (error) {
      throw new Error("Error while deleting tindakan: " + error.message);
    }
  }
}
