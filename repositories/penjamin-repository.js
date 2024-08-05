import { Sequelize } from "sequelize";
import db from "../config/database.js";
import Penjamin from "../models/penjamin-model.js";

export default class PenjaminRepository {
  // Create a new Penjamin
  static async addPenjamin(data) {
    try {
      const result = await db.transaction(async (tr) => {
        const penjamin = await Penjamin.create(data, { transaction: tr });
        return penjamin;
      });
      return result;
    } catch (error) {
      throw new Error("Error while creating penjamin: " + error.message);
    }
  }

  // Get all Penjamin
  static async getAllPenjamin() {
    try {
      const penjaminList = await Penjamin.findAll({
        where: {
          deletedAt: null,
        },
      });
      return penjaminList;
    } catch (error) {
      throw new Error("Error while retrieving penjamin: " + error.message);
    }
  }

  // Find a Penjamin by UUID
  static async findPenjamin(uuid) {
    try {
      const penjamin = await Penjamin.findOne({ where: { uuid } });
      if (!penjamin) {
        throw new Error("Penjamin not found");
      }
      return penjamin;
    } catch (error) {
      throw new Error("Error while finding penjamin: " + error.message);
    }
  }

  // Update a Penjamin by UUID
  static async updatePenjamin(uuid, data) {
    try {
      const result = await db.transaction(async (tr) => {
        const penjamin = await this.findPenjamin(uuid);
        const updatedPenjamin = await penjamin.update(data, {
          transaction: tr,
        });
        return updatedPenjamin;
      });
      return result;
    } catch (error) {
      throw new Error("Error while updating penjamin: " + error.message);
    }
  }

  static async searchPenjamin(query) {
    try {
      const penjamin = await Penjamin.findAll({
        where: {
          name: {
            [Sequelize.Op.iLike]: `%${query}%`,
          },
          deletedAt: null,
        },
      });
      return penjamin;
    } catch (error) {
      throw new Error("Error while searching Penjamin: " + error.message);
    }
  }

  // Delete a Penjamin by UUID
  static async deletePenjamin(uuid) {
    try {
      const result = await db.transaction(async (tr) => {
        const penjamin = await this.findPenjamin(uuid);
        await penjamin.update(
          {
            deletedAt: Math.floor(Date.now() / 1000),
          },
          { transaction: tr }
        );
        return true;
      });
      return result;
    } catch (error) {
      throw new Error("Error while deleting Penjamin: " + error.message);
    }
  }
}
