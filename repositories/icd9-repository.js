import { Sequelize } from "sequelize";
import db from "../config/database.js";
import ICD9 from "../models/icd9-model.js";

export default class ICD9Repository {
  // Create a new ICD9
  static async addICD9(data) {
    try {
      const result = await db.transaction(async (tr) => {
        const icd9 = await ICD9.create(data, { transaction: tr });
        return icd9;
      });

      return result;
    } catch (error) {
      throw new Error("Error while creating ICD9: " + error.message);
    }
  }

  // Get all ICD9
  static async getAllICD9() {
    try {
      const icd9List = await ICD9.findAll({
        where: {
          deletedAt: null,
        },
      });
      return icd9List;
    } catch (error) {
      throw new Error("Error while retrieving ICD9: " + error.message);
    }
  }

  // Find a ICD9 by UUID
  static async findICD9(uuid) {
    try {
      const icd9 = await ICD9.findOne({ where: { uuid } });
      if (!icd9) {
        throw new Error("ICD9 not found");
      }
      return icd9;
    } catch (error) {
      throw new Error("Error while finding ICD9: " + error.message);
    }
  }

  // Update a ICD9 by UUID
  static async updateICD9(uuid, data) {
    try {
      const result = await db.transaction(async (tr) => {
        const icd9 = await this.findICD9(uuid);
        const updatedIcd9 = await icd9.update(data, { transaction: tr });
        return updatedIcd9;
      });

      return result;
    } catch (error) {
      throw new Error("Error while updating ICD9: " + error.message);
    }
  }

  // Delete a ICD9 by UUID
  static async deleteICD9(uuid) {
    try {
      const result = await db.transaction(async (tr) => {
        const icd9 = await this.findICD9(uuid);
        await icd9.update(
          {
            deletedAt: Math.floor(Date.now() / 1000),
          },
          { transaction: tr }
        );
        return true;
      });

      return result;
    } catch (error) {
      throw new Error("Error while deleting ICD9: " + error.message);
    }
  }

  static async searchICD9(query) {
    try {
      const icd9 = await ICD9.findAll({
        where: {
          name: {
            [Sequelize.Op.iLike]: `%${query}%`,
          },
          deletedAt: null,
        },
      });
      return icd9;
    } catch (error) {
      throw new Error("Error while searching ICD9: " + error.message);
    }
  }
}
