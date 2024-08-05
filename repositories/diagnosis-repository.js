import { Sequelize } from "sequelize";
import Diagnosis from "../models/diagnosis-model.js";
import db from "../config/database.js";

export default class DiagnosisRepository {
  // Create a new Diagnosis
  static async addDiagnosis(data) {
    try {
      const result = await db.transaction(async (tr) => {
        const diagnosis = await Diagnosis.create(data, { transaction: tr });
        return diagnosis;
      });

      return result;
    } catch (error) {
      throw new Error("Error while creating Diagnosis: " + error.message);
    }
  }

  // Get all Diagnosis
  static async getAllDiagnosis() {
    try {
      const diagnosisList = await Diagnosis.findAll({
        where: {
          deletedAt: null,
        },
      });
      return diagnosisList;
    } catch (error) {
      throw new Error("Error while retrieving diagnosis: " + error.message);
    }
  }

  // Find a Diagnosis by UUID
  static async findDiagnosis(uuid) {
    try {
      const diagnosis = await Diagnosis.findOne({ where: { uuid } });
      if (!diagnosis) {
        throw new Error("Diagnosis not found");
      }
      return diagnosis;
    } catch (error) {
      throw new Error("Error while finding diagnosis: " + error.message);
    }
  }

  // Update a Diagnosis by UUID
  static async updateDiagnosis(uuid, data) {
    try {
      const result = await db.transaction(async (tr) => {
        const diagnosis = await this.findDiagnosis(uuid);
        const updatedDiagnosis = await diagnosis.update(data, {
          transaction: tr,
        });
        return updatedDiagnosis;
      });

      return result;
    } catch (error) {
      throw new Error("Error while updating diagnosis: " + error.message);
    }
  }

  // Delete a Diagnosis by UUID
  static async deleteDiagnosis(uuid) {
    try {
      const result = await db.transaction(async (tr) => {
        const diagnosis = await this.findDiagnosis(uuid);
        await diagnosis.update(
          {
            deletedAt: Math.floor(Date.now() / 1000),
          },
          { transaction: tr }
        );

        return true;
      });

      return result;
    } catch (error) {
      throw new Error("Error while deleting diagnosis: " + error.message);
    }
  }

  static async searchDiagnosis(query) {
    try {
      const diagnosis = await Diagnosis.findAll({
        where: {
          name: {
            [Sequelize.Op.iLike]: `%${query}%`,
          },
          deletedAt: null,
        },
      });
      return diagnosis;
    } catch (error) {
      throw new Error("Error while searching Diagnosis: " + error.message);
    }
  }
}
