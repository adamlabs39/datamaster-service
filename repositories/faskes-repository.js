import { Sequelize } from "sequelize";
import db from "../config/database.js";
import Faskes from "../models/faskes-model.js";

export default class FaskesRepository {
  // Create a new Faskes
  static async addFaskes(data) {
    try {
      const result = await db.transaction(async (tr) => {
        const faskes = await Faskes.create(data, { transaction: tr });
        return faskes;
      });

      return result;
    } catch (error) {
      throw new Error("Error while creating Faskes: " + error.message);
    }
  }

  // Get all Faskes
  static async getAllFaskes() {
    try {
      const faskesList = await Faskes.findAll({
        where: {
          deletedAt: null,
        },
      });
      return faskesList;
    } catch (error) {
      throw new Error("Error while retrieving Faskes: " + error.message);
    }
  }

  // Find a Faskes by UUID
  static async findFaskes(uuid) {
    try {
      const faskes = await Faskes.findOne({ where: { uuid } });
      if (!faskes) {
        throw new Error("Faskes not found");
      }
      return faskes;
    } catch (error) {
      throw new Error("Error while finding Faskes: " + error.message);
    }
  }

  // Update a Faskes by UUID
  static async updateFaskes(uuid, data) {
    try {
      const result = await db.transaction(async (tr) => {
        const faskes = await this.findFaskes(uuid);
        const updatedFaskes = await faskes.update(data, { transaction: tr });
        return updatedFaskes;
      });

      return result;
    } catch (error) {
      throw new Error("Error while updating Faskes: " + error.message);
    }
  }

  // Delete a Faskes by UUID
  static async deleteFaskes(uuid) {
    try {
      const result = await db.transaction(async (tr) => {
        const faskes = await this.findFaskes(uuid);
        await faskes.update(
          {
            deletedAt: Math.floor(Date.now() / 1000),
          },
          { transaction: tr }
        );

        return true;
      });

      return result;
    } catch (error) {
      throw new Error("Error while deleting Faskes: " + error.message);
    }
  }

  static async searchFaskes(query) {
    try {
      const faskes = await Faskes.findAll({
        where: {
          name: {
            [Sequelize.Op.iLike]: `%${query}%`,
          },
          deletedAt: null,
        },
      });
      return faskes;
    } catch (error) {
      throw new Error("Error while searching Faskes: " + error.message);
    }
  }
}
