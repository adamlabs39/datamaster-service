import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Penjamin from "../models/penjamin-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";

export default class PenjaminRepository {
  // Create a new Penjamin
  static async addPenjamin(data) {
    const result = await db.transaction(async (tr) => {
      await this.findPenjaminByCode(data.code);
      const penjamin = await Penjamin.create(data, { transaction: tr });
      return penjamin;
    });
    return result;
  }

  // Find a Penjamin by code
  static async findPenjaminByCode(code) {
    const penjamin = await Penjamin.findOne({ where: { code: code } });
    if (penjamin) {
      throw new DatabaseException(`Code Penjamin sudah terdaftar`, 409);
    }

    return !Penjamin;
  }

  static async getAllPenjaminAktif() {
    return await Penjamin.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  // Get all Penjamin
  static async getAllPenjamin(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Penjamin.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      penjaminList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a Penjamin by UUID
  static async findPenjamin(uuid) {
    const penjamin = await Penjamin.findOne({ where: { uuid } });
    if (!penjamin) {
      throw new NotFoundException();
    }
    return penjamin;
  }

  static async exportPenjamin() {
    return await Penjamin.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importPenjamin(data) {
    // proses input to db
    return true;
  }

  // Update a Penjamin by UUID
  static async updatePenjamin(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const penjamin = await this.findPenjamin(uuid);

      if (data.code) {
        if (data.code != penjamin.code) {
          await this.findPenjaminByCode(data.code);
        }
      }

      const updatedPenjamin = await penjamin.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        {
          transaction: tr,
        }
      );
      return updatedPenjamin;
    });
    return result;
  }

  static async searchPenjamin(query, page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Penjamin.findAndCountAll({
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
      penjaminList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Delete a Penjamin by UUID
  static async deletePenjamin(uuid) {
    const result = await db.transaction(async (tr) => {
      const penjamin = await this.findPenjamin(uuid);
      await penjamin.update(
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
