import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Faskes from "../models/faskes-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";

export default class FaskesRepository {
  // Create a new Faskes
  static async addFaskes(data) {
    const result = await db.transaction(async (tr) => {
      await this.findFaskesByCode(data.code);
      const faskes = await Faskes.create(data, { transaction: tr });
      return faskes;
    });

    return result;
  }

  // Find a faskes by code
  static async findFaskesByCode(code) {
    const faskes = await Faskes.findOne({ where: { code: code } });
    if (faskes) {
      throw new DatabaseException(`Code Faskes sudah terdaftar`, 409);
    }

    return !faskes;

    // return organization;
  }

  static async getAllFaskesAktif() {
    return await Faskes.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportFaskes() {
    return await Faskes.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importFaskes(data) {
    // proses input to db
    return true;
  }

  // // Get all Faskes
  // static async getAllFaskes() {
  //   const faskesList = await Faskes.findAll({
  //     where: {
  //       deletedAt: null,
  //     },
  //   });
  //   return faskesList;
  // }

  static async getAllFaskes(page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Faskes.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      faskesList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a Faskes by UUID
  static async findFaskes(uuid) {
    const faskes = await Faskes.findOne({ where: { uuid } });
    if (!faskes) {
      throw new NotFoundException(`Faskes with UUID ${uuid} not found`, 404);
    }
    return faskes;
  }

  // Update a Faskes by UUID
  static async updateFaskes(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const faskes = await this.findFaskes(uuid);
      const updatedFaskes = await faskes.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedFaskes;
    });

    return result;
  }

  // Delete a Faskes by UUID
  static async deleteFaskes(uuid) {
    const result = await db.transaction(async (tr) => {
      const faskes = await this.findFaskes(uuid);
      await faskes.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );

      return true;
    });

    return result;
  }

  static async restoreFaskes(uuid) {
    const result = await db.transaction(async (tr) => {
      const faskes = await this.findFaskes(uuid);
      await faskes.update(
        {
          deletedAt: null,
        },
        { transaction: tr }
      );

      return true;
    });

    return result;
  }

  static async searchFaskes(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Faskes.findAndCountAll({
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
      faskesList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }
}
