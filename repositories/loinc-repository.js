import { Sequelize } from "sequelize";
import db from "../config/database.js";
import LOINC from "../models/loinc-model.js";

export default class LOINCRepository {
  // Create a new LOINC
  static async addLOINC(data) {
    try {
      const result = await db.transaction(async (tr) => {
        const loinc = await LOINC.create(data, { transaction: tr });
        return loinc;
      });

      return result;
    } catch (error) {
      throw new Error("Error while creating LOINC: " + error.message);
    }
  }

  // Get all LOINC
  static async getAllLOINC() {
    try {
      const loincList = await LOINC.findAll({
        where: {
          deletedAt: null,
        },
      });
      return loincList;
    } catch (error) {
      throw new Error("Error while retrieving LOINC: " + error.message);
    }
  }

  // Find a LOINC by UUID
  static async findLOINC(uuid) {
    try {
      const loinc = await LOINC.findOne({ where: { uuid } });
      if (!loinc) {
        throw new Error("LOINC not found");
      }
      return loinc;
    } catch (error) {
      throw new Error("Error while finding LOINC: " + error.message);
    }
  }

  // Update a LOINC by UUID
  static async updateLOINC(uuid, data) {
    try {
      const result = await db.transaction(async (tr) => {
        const loinc = await this.findLOINC(uuid);
        const updatedLOINC = await loinc.update(data, { transaction: tr });
        return updatedLOINC;
      });

      return result;
    } catch (error) {
      throw new Error("Error while updating LOINC: " + error.message);
    }
  }

  // Delete a LOINC by UUID
  static async deleteLOINC(uuid) {
    try {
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
    } catch (error) {
      throw new Error("Error while deleting LOINC: " + error.message);
    }
  }

  static async searchLOINC(query) {
    try {
      const loinc = await LOINC.findAll({
        where: {
          name: {
            [Sequelize.Op.iLike]: `%${query}%`,
          },
          deletedAt: null,
        },
      });
      return loinc;
    } catch (error) {
      throw new Error("Error while searching LOINC: " + error.message);
    }
  }
}
