import { Sequelize } from "sequelize";
import db from "../config/database.js";
import Dokter from "../models/dokter-model.js";

export default class DokterRepository {
  // Create a new Dokter
  static async addDokter(data) {
    try {
      const result = await db.transaction(async (tr) => {
        const dokter = await Dokter.create(data, { transaction: tr });
        return dokter;
      });
      return result;
    } catch (error) {
      throw new Error("Error while creating dokter: " + error.message);
    }
  }

  // Get all Dokter
  static async getAllDokter() {
    try {
      const dokterList = await Dokter.findAll({
        where: {
          deletedAt: null,
        },
      });
      return dokterList;
    } catch (error) {
      throw new Error("Error while retrieving dokter: " + error.message);
    }
  }

  // Find a Dokter by UUID
  static async findDokter(uuid) {
    try {
      const dokter = await Dokter.findOne({ where: { uuid } });
      if (!dokter) {
        throw new Error("Dokter not found");
      }
      return dokter;
    } catch (error) {
      throw new Error("Error while finding dokter: " + error.message);
    }
  }

  // Update a Dokter by UUID
  static async updateDokter(uuid, data) {
    try {
      const result = await db.transaction(async (tr) => {
        const dokter = await this.findDokter(uuid);
        const updatedDokter = await dokter.update(data, { transaction: tr });
        return updatedDokter;
      });
      return result;
    } catch (error) {
      throw new Error("Error while updating dokter: " + error.message);
    }
  }

  static async searchDokter(query) {
    try {
      const dokter = await Dokter.findAll({
        where: {
          name: {
            [Sequelize.Op.iLike]: `%${query}%`,
          },
          deletedAt: null,
        },
      });
      return dokter;
    } catch (error) {
      throw new Error("Error while searching Dokter: " + error.message);
    }
  }

  // Delete a Dokter by UUID
  static async deleteDokter(uuid) {
    try {
      const result = await db.transaction(async (tr) => {
        const dokter = await this.findDokter(uuid);
        await dokter.update(
          {
            deletedAt: Math.floor(Date.now() / 1000),
          },
          { transaction: tr }
        );
        return true;
      });
      return result;
    } catch (error) {
      throw new Error("Error while deleting dokter: " + error.message);
    }
  }
}
