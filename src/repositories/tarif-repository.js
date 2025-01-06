import { Op, Sequelize, Transaction } from "sequelize";
import db from "../configurations/database.js";
import Tarif from "../models/tarif-model.js";

export default class TarifRepository {

  /**
   * 
   * @param {Array{}} tarifList 
   * @param {Transaction} tr 
   */
  static async saveAll(tarifList, tr) {
    await Tarif.bulkCreate(tarifList, { transaction: tr });
  }


  static async addTarif(data, transaction) {
    return await Tarif.create(data, { transaction });
  }

  static async getAllTarif(jenis = null, name = null) {
    const whereClause = {};
    if (jenis) whereClause.jenis_tarif = jenis;
    if (name) whereClause.name = { [Op.iLike]: `%${name}%` };
    return await Tarif.findAll({ where: whereClause });
  }

  static async findTarifByCode(code, faskesUuid) {
    return await Tarif.findOne({ where: { 
      [Op.and]: [
        {
          code
        },
        {
          faskes_uuid: faskesUuid
        },
        {
          deletedAt: {
            [Op.is]: null
          }
        }
      ]
     }
    });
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

  static async updateTarif(tarif, data, transaction) {
    return await tarif.update(
      data,
      {
        updatedAt: Math.floor(Date.now() / 1000),
      },
      { transaction }
    );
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

  static async deleteTarif(tarif, transaction) {
    return await tarif.destroy({ transaction });
  }
}
