import { Sequelize } from "sequelize";
import db from "../config/database.js";
import Penjamin from "../models/penjamin-model.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class PenjaminRepository {
  // Create a new Penjamin
  static async addPenjamin(data) {
    const result = await db.transaction(async (tr) => {
      const penjamin = await Penjamin.create(data, { transaction: tr });
      return penjamin;
    });
    return result;
  }

  static async getAllPenjaminAktif() {
    return await Penjamin.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async getAllPenjaminPaginate(page = 1, limit = 10) {
    // Jika limit valid, lakukan paginasi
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

  static async getAllPenjamin() {
    const { count, rows } = await Penjamin.findAndCountAll({
      where: {
        deletedAt: null,
      },
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      penjaminList: rows,
      currentPage: 1,
      paginationInfo: {
        currentPage: 1,
        totalPages: 1,
        limit: count,
      },
    };
  }

  // Find a Penjamin by UUID
  static async findPenjamin(uuid) {
    const penjamin = await Penjamin.findOne({ where: { uuid } });
    if (!penjamin) {
      throw new NotFoundException(`Penjamin with UUID ${uuid} not found`, 404);
    }
    return penjamin;
  }

  // Update a Penjamin by UUID
  static async updatePenjamin(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const penjamin = await this.findPenjamin(uuid);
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

  static async searchPenjamin(query) {
    const penjamin = await Penjamin.findAll({
      where: {
        name: {
          [Sequelize.Op.iLike]: `%${query}%`,
        },
        deletedAt: null,
      },
    });
    return penjamin;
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
