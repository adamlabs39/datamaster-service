import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Tarif from "../models/tarif-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";

export default class TarifRepository {
  // Create a new Tarif
  static async addTarif(data) {
    const result = await db.transaction(async (tr) => {
      await this.findTarifByName(data.name);
      const tarif = await Tarif.create(data, { transaction: tr });
      return tarif;
    });
    return result;
  }

  // Get all Tarif
  static async getAllTarif(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Tarif.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      tarifList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a Tarif by code
  static async findTarifByName(name) {
    const tarif = await Tarif.findOne({ where: { name: name } });
    if (tarif) {
      throw new DatabaseException(`Name Tarif sudah terdaftar`, 409);
    }

    return !tarif;
  }

  static async getAllTarifAktif() {
    return await Tarif.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  // Find a Tarif by UUID
  static async findTarif(uuid) {
    const tarif = await Tarif.findOne({ where: { uuid } });
    if (!tarif) {
      throw new NotFoundException(`Tarif with UUID ${uuid} not found`, 404);
    }
    return tarif;
  }

  // Update a Tarif by UUID
  static async updateTarif(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const tarif = await this.findTarif(uuid);
      if (data.name) {
        await this.findTarifByName(data.name);
      }
      const updatedTarif = await tarif.update(
        data,
        {
          updatedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
      return updatedTarif;
    });

    return result;
  }

  static async searchTarif(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Tarif.findAndCountAll({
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
      tarifList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async exportTarif() {
    return await Tarif.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importTarif(data) {
    // proses input to db
    return true;
  }

  // Delete a Tarif by UUID
  static async deleteTarif(uuid) {
    const result = await db.transaction(async (tr) => {
      const tarif = await this.findTarif(uuid);
      await tarif.update(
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
