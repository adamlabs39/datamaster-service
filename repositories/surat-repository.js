import { Sequelize } from "sequelize";
import db from "../config/database.js";
import Surat from "../models/surat-model.js";

export default class SuratRepository {
  // Create a new Surat
  static async addSurat(data) {
    try {
      const result = await db.transaction(async (tr) => {
        const surat = await Surat.create(data, { transaction: tr });
        return surat;
      });
      return result;
    } catch (error) {
      throw new Error("Error while creating Surat: " + error.message);
    }
  }

  // Get all Surat
  static async getAllSurat() {
    try {
      const suratList = await Surat.findAll({
        where: {
          deletedAt: null,
        },
      });
      return suratList;
    } catch (error) {
      throw new Error("Error while retrieving Surat: " + error.message);
    }
  }

  // Find a Surat by UUID
  static async findSurat(uuid) {
    try {
      const surat = await Surat.findOne({ where: { uuid } });
      if (!surat) {
        throw new Error("Surat not found");
      }
      return surat;
    } catch (error) {
      throw new Error("Error while finding Surat: " + error.message);
    }
  }

  // Update a Surat by UUID
  static async updateSurat(uuid, data) {
    try {
      const result = await db.transaction(async (tr) => {
        const surat = await this.findSurat(uuid);
        const updatedSurat = await surat.update(data);
        return updatedSurat;
      });

      return result;
    } catch (error) {
      throw new Error("Error while updating Surat: " + error.message);
    }
  }

  static async searchSurat(query) {
    try {
      const surat = await Surat.findAll({
        where: {
          name: {
            [Sequelize.Op.iLike]: `%${query}%`,
          },
          deletedAt: null,
        },
      });
      return surat;
    } catch (error) {
      throw new Error("Error while searching surat: " + error.message);
    }
  }

  // Delete a Surat by UUID
  static async deleteSurat(uuid) {
    try {
      const result = await db.transaction(async (tr) => {
        const surat = await this.findSurat(uuid);
        await surat.update(
          {
            deletedAt: Math.floor(Date.now() / 1000),
          },
          { transaction: tr }
        );
        return true;
      });

      return result;
    } catch (error) {
      throw new Error("Error while deleting Surat: " + error.message);
    }
  }
}
