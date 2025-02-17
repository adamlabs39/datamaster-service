import { Op, Sequelize, Transaction } from "sequelize";
import sequelizeInstance from "@adameds/model-sdk/instance";
import Tarif from "../models/tarif-model.js";
import { TarifModel } from "@adameds/model-sdk/datamaster";
import { BaseRePosiotry } from "./base-repository.js";
import { toEpochDate } from "../helpers/helper.js";

export default class TarifRepository extends BaseRePosiotry {
  /**
   *
   * @param {TarifModel} request
   * @param {Transaction} transaction
   * @returns {Promise<number>}
   */
  static async update(request, transaction) {
    request.updatedAt = toEpochDate(new Date());
    const affected = await TarifModel.update(request, {
      transaction: transaction,
      where: {
        [Op.and]: [
          {
            uuid: request.uuid,
          },
          {
            faskes_uuid: request.faskes_uuid,
          },
        ],
      },
    });
    return affected[0];
  }

  /**
   *
   * @param {Array{}} tarifList
   * @param {Transaction} tr
   */
  static async saveAll(tarifList, tr) {
    await Tarif.bulkCreate(tarifList, { transaction: tr });
  }

  /**
   *
   * @param {{jenis_tarif: string, name: string, limit: number, offset: number, order_by: string, faskes_uuid: string, is_mcu: boolean}} request
   * @returns
   */
  static async findAll(request) {
    let whereClause = {
      [Op.and]: [
        {
          faskes_uuid: request.faskes_uuid,
        },
        {
          deletedAt: {
            [Op.is]: null,
          },
        },
      ],
    };
    if (request.jenis_tarif) {
      whereClause = {
        [Op.and]: [
          {
            faskes_uuid: request.faskes_uuid,
          },
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            jenis_tarif: request.jenis_tarif,
          },
        ],
      };
    }
    if (request.name) {
      whereClause = {
        [Op.and]: [
          {
            faskes_uuid: request.faskes_uuid,
          },
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            name: {
              [Op.iLike]: `%${request.name}%`,
            },
          },
        ],
      };
    }
    if (request.is_mcu !== null) {
      whereClause = {
        [Op.and]: [
          {
            faskes_uuid: request.faskes_uuid,
          },
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            is_mcu: request.is_mcu,
          },
        ],
      };
    }
    const result = await TarifModel.findAll({
      where: whereClause,
      order: [["id", request.order_by]],
    });
    return result.map((t) => {
      let trf = t.toJSON();
      trf.tag_penjamin = JSON.parse(t.toJSON().penjamin);
      trf.tag_unit_pelayanan = JSON.parse(t.toJSON().unit_pelayanan);
      trf.tindakan = JSON.parse(t.toJSON().tindakan);
      delete trf.penjamin;
      delete trf.unit_pelayanan;
      return trf;
    });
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
              [Op.is]: null,
            },
          },
          {
            status: true,
          },
          {
            faskes_uuid: faskes_uuid,
          },
        ],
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
            name: `%${query}%`,
          },
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            faskes_uuid: faskes_uuid,
          },
        ],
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
