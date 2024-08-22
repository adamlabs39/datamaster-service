import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Surat from "../models/surat-model.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class SuratRepository {
  // Create a new Surat
  static async addSurat(data) {
    const result = await db.transaction(async (tr) => {
      await this.findSuratByCode(data.code);
      const surat = await Surat.create(data, { transaction: tr });
      return surat;
    });
    return result;
  }

  // Find a Surat by code
  static async findSuratByCode(code) {
    const surat = await Surat.findOne({ where: { code: code } });
    if (surat) {
      throw new DatabaseException(`Code Surat sudah terdaftar`, 409);
    }

    return !surat;
  }

  // Get all Surat
  static async getAllSurat(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Surat.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      suratList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllSuratAktif() {
    return await Surat.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  // Find a Surat by UUID
  static async findSurat(uuid) {
    const surat = await Surat.findOne({ where: { uuid } });
    if (!surat) {
      throw new NotFoundException();
    }
    return surat;
  }

  // Update a Surat by UUID
  static async updateSurat(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const surat = await this.findSurat(uuid);
      if (data.code) {
        if (data.code != surat.code) {
          await this.findSuratByCode(data.code);
        }
      }
      const updatedSurat = await surat.update(
        data,
        {
          updatedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
      return updatedSurat;
    });

    return result;
  }

  static async searchSurat(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Surat.findAndCountAll({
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
      suratList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async exportSurat() {
    return await Surat.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importSurat(data) {
    // proses input to db
    return true;
  }

  // Delete a Surat by UUID
  static async deleteSurat(uuid) {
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
  }
}
