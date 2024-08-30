import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import AntrianPoli from "../models/antrian_poli-model.js";

export default class AntrianPoliRepository {
  static async addAntrianPoli(data) {
    const result = await db.transaction(async (tr) => {
      return await AntrianPoli.create(data, { transaction: tr });
    });

    return result;
  }

  static async findAntrianPoliByCode(code_antrian_poli) {
    return await AntrianPoli.findOne({
      where: { code_antrian_poli: code_antrian_poli },
    });
  }

  static async findAntrianPoliByCodeDokter(code_antrian_dokter) {
    return await AntrianPoli.findOne({
      where: { code_antrian_dokter: code_antrian_dokter },
    });
  }

  static async findAntrianPoliByLokasiUuid(lokasi_uuid) {
    return await AntrianPoli.findOne({
      where: { lokasi_uuid: lokasi_uuid },
    });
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

  static async findAntrianPoliById(uuid) {
    return await AntrianPoli.findOne({ where: { uuid: uuid } });
  }

  static async updateAntrianPoli(antrianPoli, data) {
    const result = await db.transaction(async (tr) => {
      return await antrianPoli.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });

    return result;
  }

  static async deleteAntrianPoli(antrianPoli) {
    const result = await db.transaction(async (tr) => {
      return await antrianPoli.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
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
