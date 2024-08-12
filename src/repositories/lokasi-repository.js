import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Lokasi from "../models/lokasi-model.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class LokasiRepository {
  // Create a new Lokasi
  static async addLokasi(data) {
    const result = await db.transaction(async (tr) => {
      const lokasi = await Lokasi.create(data, { transaction: tr });
      return lokasi;
    });
    return result;
  }

  // Get all Lokasi
  static async getAllLokasi(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Lokasi.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      lokasiList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a Lokasi by UUID
  static async findLokasi(uuid) {
    const lokasi = await Lokasi.findOne({ where: { uuid } });
    if (!lokasi) {
      throw new NotFoundException(`Lokasi with UUID ${uuid} not found`, 404);
    }
    return lokasi;
  }

  static async exportLokasi() {
    return await Lokasi.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importLokasi(data) {
    // proses input to db
    return true;
  }

  // Update a Lokasi by UUID
  static async updateLokasi(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const lokasi = await this.findLokasi(uuid);
      const updatedLokasi = await lokasi.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedLokasi;
    });
    return result;
  }

  static async searchLokasi(query, page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Lokasi.findAndCountAll({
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
      lokasiList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllLokasiAktif() {
    return await Lokasi.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  // Delete a Lokasi by UUID
  static async deleteLokasi(uuid) {
    const result = await db.transaction(async (tr) => {
      const lokasi = await this.findLokasi(uuid);
      await lokasi.update(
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
