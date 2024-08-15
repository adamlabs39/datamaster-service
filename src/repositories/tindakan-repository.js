import { Sequelize } from "sequelize";
import Tindakan from "../models/tindakan-model.js";
import db from "../configurations/database.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class TindakanRepository {
  // Create a new Tindakan
  static async addTindakan(data) {
    const result = await db.transaction(async (tr) => {
      const tindakan = await Tindakan.create(data, { transaction: tr });
      return tindakan;
    });
    return result;
  }

  // Get all Tindakan
  static async getAllTindakan(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Tindakan.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      tindakanList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllTindakanAktif() {
    return await Tindakan.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportTindakan() {
    return await Tindakan.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importTindakan(data) {
    // proses input to db
    return true;
  }

  // Find a Tindakan by UUID
  static async findTindakan(uuid) {
    const tindakan = await Tindakan.findOne({ where: { uuid } });
    if (!tindakan) {
      throw new NotFoundException(`Tindakan with UUID ${uuid} not found`, 404);
    }
    return tindakan;
  }

  // Update a Tindakan by UUID
  static async updateTindakan(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const tindakan = await this.findTindakan(uuid);
      const updatedTindakan = await tindakan.update(
        data,
        {
          updatedAt: Math.floor(Date.now() / 1000),
        },
        {
          transaction: tr,
        }
      );
      return updatedTindakan;
    });
    return result;
  }

  static async searchTindakan(query, page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Tindakan.findAndCountAll({
      where: {
        deletedAt: null,
        name: {
          [Sequelize.Op.iLike]: `%${query}%`,
        },
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      tindakanList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Delete a Tindakan by UUID
  static async deleteTindakan(uuid) {
    const result = await db.transaction(async (tr) => {
      const tindakan = await this.findTindakan(uuid);
      await tindakan.update(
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
