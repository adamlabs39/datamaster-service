import { Sequelize } from "sequelize";
import db from "../config/database.js";
import LOINC from "../models/loinc-model.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class LOINCRepository {
  // Create a new LOINC
  static async addLOINC(data) {
    const result = await db.transaction(async (tr) => {
      const loinc = await LOINC.create(data, { transaction: tr });
      return loinc;
    });

    return result;
  }

  // Get all LOINC
  static async getAllLOINC() {
    const loincList = await LOINC.findAll({
      where: {
        deletedAt: null,
      },
    });
    return loincList;
  }

  // Find a LOINC by UUID
  static async findLOINC(uuid) {
    const loinc = await LOINC.findOne({ where: { uuid } });
    if (!loinc) {
      throw new NotFoundException(`LOINC with UUID ${uuid} not found`, 404);
    }
    return loinc;
  }

  // Update a LOINC by UUID
  static async updateLOINC(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const loinc = await this.findLOINC(uuid);
      const updatedLOINC = await loinc.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedLOINC;
    });

    return result;
  }

  // Delete a LOINC by UUID
  static async deleteLOINC(uuid) {
    const result = await db.transaction(async (tr) => {
      const loinc = await this.findLOINC(uuid);
      await loinc.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
      return true;
    });

    return result;
  }

  static async searchLOINC(query) {
    const loinc = await LOINC.findAll({
      where: {
        name: {
          [Sequelize.Op.iLike]: `%${query}%`,
        },
        deletedAt: null,
      },
    });
    return loinc;
  }
}
