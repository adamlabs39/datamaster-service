import { Sequelize } from "sequelize";
import db from "../config/database.js";
import SNOMED from "../models/snomed-model.js";

export default class SNOMEDRepository {
  // Create a new SNOMED
  static async addSNOMED(data) {
    try {
      const result = await db.transaction(async (tr) => {
        const snomed = await SNOMED.create(data, { transaction: tr });
        return snomed;
      });

      return result;
    } catch (error) {
      throw new Error("Error while creating SNOMED: " + error.message);
    }
  }

  // Get all SNOMED
  static async getAllSNOMED() {
    try {
      const snomedList = await SNOMED.findAll({
        where: {
          deletedAt: null,
        },
      });
      return snomedList;
    } catch (error) {
      throw new Error("Error while retrieving SNOMED: " + error.message);
    }
  }

  // Find a SNOMED by UUID
  static async findSNOMED(uuid) {
    try {
      const snomed = await SNOMED.findOne({ where: { uuid } });
      if (!snomed) {
        throw new Error("SNOMED not found");
      }
      return snomed;
    } catch (error) {
      throw new Error("Error while finding SNOMED: " + error.message);
    }
  }

  // Update a SNOMED by UUID
  static async updateSNOMED(uuid, data) {
    try {
      const result = await db.transaction(async (tr) => {
        const snomed = await this.findSNOMED(uuid);
        const updatedSNOMED = await snomed.update(data, { transaction: tr });
        return updatedSNOMED;
      });

      return result;
    } catch (error) {
      throw new Error("Error while updating SNOMED: " + error.message);
    }
  }

  // Delete a SNOMED by UUID
  static async deleteSNOMED(uuid) {
    try {
      const result = await db.transaction(async (tr) => {
        const snomed = await this.findSNOMED(uuid);
        await snomed.update(
          {
            deletedAt: Math.floor(Date.now() / 1000),
          },
          { transaction: tr }
        );
        return true;
      });

      return result;
    } catch (error) {
      throw new Error("Error while deleting SNOMED: " + error.message);
    }
  }

  static async searchSNOMED(query) {
    try {
      const snomed = await SNOMED.findAll({
        where: {
          name: {
            [Sequelize.Op.iLike]: `%${query}%`,
          },
          deletedAt: null,
        },
      });
      return snomed;
    } catch (error) {
      throw new Error("Error while searching SNOMED: " + error.message);
    }
  }
}
