import { Sequelize } from "sequelize";
import db from "../config/database.js";
import Faskes from "../models/faskes-model.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class FaskesRepository {
  // Create a new Faskes
  static async addFaskes(data) {
    const result = await db.transaction(async (tr) => {
      const faskes = await Faskes.create(data, { transaction: tr });
      return faskes;
    });

    return result;
  }

  // Get all Faskes
  static async getAllFaskes() {
    const faskesList = await Faskes.findAll({
      where: {
        deletedAt: null,
      },
    });
    return faskesList;
  }

  // Find a Faskes by UUID
  static async findFaskes(uuid) {
    const faskes = await Faskes.findOne({ where: { uuid } });
    if (!faskes) {
      throw new NotFoundException(`Faskes with UUID ${uuid} not found`, 404);
    }
    return faskes;
  }

  // Update a Faskes by UUID
  static async updateFaskes(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const faskes = await this.findFaskes(uuid);
      const updatedFaskes = await faskes.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedFaskes;
    });

    return result;
  }

  // Delete a Faskes by UUID
  static async deleteFaskes(uuid) {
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
  }

  static async restoreFaskes(uuid) {
    const result = await db.transaction(async (tr) => {
      const faskes = await this.findFaskes(uuid);
      await faskes.update(
        {
          deletedAt: null,
        },
        { transaction: tr }
      );

      return true;
    });

    return result;
  }

  static async searchFaskes(query) {
    const faskes = await Faskes.findAll({
      where: {
        name: {
          [Sequelize.Op.iLike]: `%${query}%`,
        },
        deletedAt: null,
      },
    });
    return faskes;
  }
}
