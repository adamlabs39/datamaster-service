import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Tarif from "../models/tarif-model.js";

export default class TarifRepository {
  static async addTarif(data, transaction) {
    return await Tarif.create(data, { transaction });
  }

  static async getAllTarif() {
    return await Tarif.findAll();
  }
  static async getAllTarifTindakan() {
    return await Tarif.findAll({
      where: { jenis_tarif: "Tindakan" },
    });
  }
  static async getAllTarifRuangan() {
    return await Tarif.findAll({
      where: { jenis_tarif: "Ruangan" },
    });
  }

  // static async getAllTarif(page = 1, limit = 10) {
  //   const offset = (page - 1) * limit;
  //   const { count, rows } = await Tarif.findAndCountAll({
  //     where: {
  //       deletedAt: null,
  //     },
  //     limit: limit,
  //     offset: offset,
  //     order: [["createdAt", "DESC"]],
  //   });

  //   return {
  //     totalItems: count,
  //     tarifList: rows,
  //     currentPage: page,
  //     paginationInfo: {
  //       currentPage: page,
  //       totalPages: Math.ceil(count / limit),
  //       limit: limit,
  //     },
  //   };
  // }

  static async findTarifByCode(code) {
    return await Tarif.findOne({ where: { code } });
  }

  static async getAllTarifAktif() {
    return await Tarif.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async findTarifById(uuid) {
    return await Tarif.findOne({ where: { uuid } });
  }

  static async updateTarif(tarif, data) {
    const result = await db.transaction(async (tr) => {
      return await tarif.update(
        data,
        {
          updatedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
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

  static async deleteTarif(tarif) {
    const result = await db.transaction(async (tr) => {
      return await tarif.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
    return result;
  }
}
