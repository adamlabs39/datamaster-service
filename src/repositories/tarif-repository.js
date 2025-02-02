import { Op, Sequelize, Transaction } from "sequelize";
import sequelizeInstance from "@adameds/model-sdk/instance";
import Tarif from "../models/tarif-model.js";
import { TarifModel } from "@adameds/model-sdk/datamaster";
import { BaseRePosiotry } from "./base-repository.js";

export default class TarifRepository extends BaseRePosiotry {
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

  static async getAllTarif(jenis = null, name = null, faskes_uuid) {
    let whereClause = {
      [Op.and]: [
        {
          faskes_uuid: faskes_uuid,
        },
        {
          deletedAt: {
            [Op.is]: null,
          },
        },
      ],
    };
    if (jenis) {
      whereClause = {
        [Op.and]: [
          {
            faskes_uuid: faskes_uuid,
          },
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            jenis_tarif: jenis,
          },
        ],
      };
    }
    if (name) {
      whereClause = {
        [Op.and]: [
          {
            faskes_uuid: faskes_uuid,
          },
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            name: `%${name}%`,
          },
        ],
      };
    }
    return await TarifModel.findAll({ where: whereClause });
  }

  static async findTarifByCode(code, faskesUuid) {
    return await Tarif.findOne({
      where: {
        [Op.and]: [
          {
            code,
          },
          {
            faskes_uuid: faskesUuid,
          },
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
        ],
      },
    });
  }

  static async getAllTarifAktif(faskes_uuid) {
    return await Tarif.findAll({
      where: {
        [Op.and]: [
          {
            deletedAt: {
              [Op.is]: null
            }
          },
          {
            status: true
          },
          {
            faskes_uuid: faskes_uuid
          }
        ]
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

  static async searchTarif(query, page = 1, limit = 10, faskes_uuid) {
    const offset = (page - 1) * limit;
    const { count, rows } = await TarifModel.findAndCountAll({
      where: {
        [Op.and]: [
          {
            name: `%${query}%`
          },
          {
            deletedAt: {
              [Op.is]: null
            }
          },
          {
            faskes_uuid: faskes_uuid
          }
        ]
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
