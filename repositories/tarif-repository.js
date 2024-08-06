import { Sequelize } from "sequelize";
import db from "../config/database.js";
import Tarif from "../models/tarif-model.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class TarifRepository {
  // Create a new Tarif
  static async addTarif(data) {
    const result = await db.transaction(async (tr) => {
      const tarif = await Tarif.create(data, { transaction: tr });
      return tarif;
    });
    return result;
  }

  // Get all Tarif
  static async getAllTarif() {
    const tarifList = await Tarif.findAll({
      where: {
        deletedAt: null,
      },
    });
    return tarifList;
  }

  // Find a Tarif by UUID
  static async findTarif(uuid) {
    const tarif = await Tarif.findOne({ where: { uuid } });
    if (!tarif) {
      throw new NotFoundException(`Tarif with UUID ${uuid} not found`, 404);
    }
    return tarif;
  }

  // Update a Tarif by UUID
  static async updateTarif(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const tarif = await this.findTarif(uuid);
      const updatedTarif = await tarif.update(
        data,
        {
          updatedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
      return updatedTarif;
    });

    return result;
  }

  static async searchTarif(query) {
    const tarif = await Tarif.findAll({
      where: {
        name: {
          [Sequelize.Op.iLike]: `%${query}%`,
        },
        deletedAt: null,
      },
    });
    return tarif;
  }

  // Delete a Tarif by UUID
  static async deleteTarif(uuid) {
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
  }
}
