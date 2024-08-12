import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Dokter from "../models/dokter-model.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class DokterRepository {
  // Create a new Dokter
  static async addDokter(data) {
    const result = await db.transaction(async (tr) => {
      const dokter = await Dokter.create(data, { transaction: tr });
      return dokter;
    });
    return result;
  }

  // Get all Dokter
  static async getAllDokter(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Dokter.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      dokterList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a Dokter by UUID
  static async findDokter(uuid) {
    const dokter = await Dokter.findOne({ where: { uuid } });
    if (!dokter) {
      throw new NotFoundException(`Dokter with UUID ${uuid} not found`, 404);
    }
    return dokter;
  }

  static async exportDokter() {
    return await Dokter.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importDokter(data) {
    // proses input to db
    return true;
  }

  // Update a Dokter by UUID
  static async updateDokter(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const dokter = await this.findDokter(uuid);
      const updatedDokter = await dokter.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedDokter;
    });
    return result;
  }

  static async getAllDokterAktif() {
    return await Dokter.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async searchDokter(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Dokter.findAndCountAll({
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
      dokterList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Delete a Dokter by UUID
  static async deleteDokter(uuid) {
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
  }

  static async restoreDokter(uuid) {
    const result = await db.transaction(async (tr) => {
      const dokter = await this.findDokter(uuid);
      await dokter.update(
        {
          deletedAt: null,
        },
        { transaction: tr }
      );
      return true;
    });
    return result;
  }
}
