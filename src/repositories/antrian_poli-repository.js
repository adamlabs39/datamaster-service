import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";
import AntrianPoli from "../models/antrian_poli-model.js";

export default class AntrianPoliRepository {
  // Create a new AntrianPoli
  static async addAntrianPoli(data) {
    const result = await db.transaction(async (tr) => {
      if (data.lokasi_uuid) {
        await this.findAntrianPoliByLokasiUuid(data.lokasi_uuid);
      }
      const antrianPoli = await AntrianPoli.create(data, { transaction: tr });
      return antrianPoli;
    });

    return result;
  }

  // Find a AntrianPoli by code
  static async findAntrianPoliByLokasiUuid(lokasi_uuid) {
    const antrianPoli = await AntrianPoli.findOne({
      where: { lokasi_uuid: lokasi_uuid },
    });
    if (antrianPoli) {
      throw new DatabaseException(
        `Lokasi UUID Antrian Poli sudah terdaftar`,
        409
      );
    }

    return !antrianPoli;
  }

  static async getAllAntrianPoliAktif() {
    return await AntrianPoli.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportAntrianPoli() {
    return await AntrianPoli.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importAntrianPoli(data) {
    // proses input to db
    return true;
  }

  static async getAllAntrianPoli(page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await AntrianPoli.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      AntrianPoliList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a AntrianPoli by UUID
  static async findAntrianPoli(uuid) {
    const antrianPoli = await AntrianPoli.findOne({ where: { uuid } });
    if (!antrianPoli) {
      throw new NotFoundException();
    }
    return antrianPoli;
  }

  // Update a AntrianPoli by UUID
  static async updateAntrianPoli(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const antrianPoli = await this.findAntrianPoli(uuid);
      if (data.lokasi_uuid) {
        if (data.lokasi_uuid != antrianPoli.lokasi_uuid) {
          await this.findAntrianPoliByLokasiUuid(data.lokasi_uuid);
        }
      }
      const updatedAntrianPoli = await antrianPoli.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedAntrianPoli;
    });

    return result;
  }

  // Delete a AntrianPoli by UUID
  static async deleteAntrianPoli(uuid) {
    const result = await db.transaction(async (tr) => {
      const antrianPoli = await this.findAntrianPoli(uuid);
      await antrianPoli.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );

      return true;
    });

    return result;
  }

  static async restoreAntrianPoli(uuid) {
    const result = await db.transaction(async (tr) => {
      const AntrianPoli = await this.findAntrianPoli(uuid);
      await AntrianPoli.update(
        {
          deletedAt: null,
        },
        { transaction: tr }
      );

      return true;
    });

    return result;
  }

  static async searchAntrianPoli(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await AntrianPoli.findAndCountAll({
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
      antrianPoliList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }
}
