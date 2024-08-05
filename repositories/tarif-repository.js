import { Sequelize } from "sequelize";
import db from "../config/database.js";
import Tarif from "../models/tarif-model.js";

export default class TarifRepository {
  // Create a new Tarif
  static async addTarif(data) {
    try {
      const result = await db.transaction(async (tr) => {
        const tarif = await Tarif.create(data, { transaction: tr });
        return tarif;
      });
      return result;
    } catch (error) {
      throw new Error("Error while creating tarif: " + error.message);
    }
  }

  // Get all Tarif
  static async getAllTarif() {
    try {
      const tarifList = await Tarif.findAll({
        where: {
          deletedAt: null,
        },
      });
      return tarifList;
    } catch (error) {
      throw new Error("Error while retrieving tarif: " + error.message);
    }
  }

  // Find a Tarif by UUID
  static async findTarif(uuid) {
    try {
      const tarif = await Tarif.findOne({ where: { uuid } });
      if (!tarif) {
        throw new Error("Tarif not found");
      }
      return tarif;
    } catch (error) {
      throw new Error("Error while finding tarif: " + error.message);
    }
  }

  // Update a Tarif by UUID
  static async updateTarif(uuid, data) {
    try {
      const result = await db.transaction(async (tr) => {
        const tarif = await this.findTarif(uuid);
        const updatedTarif = await tarif.update(data, { transaction: tr });
        return updatedTarif;
      });

      return result;
    } catch (error) {
      throw new Error("Error while updating tarif: " + error.message);
    }
  }

  static async searchTarif(query) {
    try {
      const tarif = await Tarif.findAll({
        where: {
          name: {
            [Sequelize.Op.iLike]: `%${query}%`,
          },
          deletedAt: null,
        },
      });
      return tarif;
    } catch (error) {
      throw new Error("Error while searching Tarif: " + error.message);
    }
  }

  // Delete a Tarif by UUID
  static async deleteTarif(uuid) {
    try {
      const result = await db.transaction(async (tr) => {
        const tarif = await this.findTarif(uuid);
        await tarif.update(
          {
            deletedAt: Math.floor(Date.now() / 1000),
          },
          { transaction: tr }
        );
        return true;
      });

      return result;
    } catch (error) {
      throw new Error("Error while deleting tarif: " + error.message);
    }
  }
}
