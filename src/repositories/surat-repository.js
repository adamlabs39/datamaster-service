import { Op, where } from "sequelize";
import db from "../configurations/database.js";
import Surat from "../models/surat-model.js";
import { SuratModel } from "@adameds/model-sdk/datamaster";

export default class SuratRepository {
  static async addSurat(data) {
    const result = await db.transaction(async (tr) => {
      return await SuratModel.create(data, { transaction: tr });
    });
    return result;
  }

  static async findSuratByCode(code) {
    return await SuratModel.findOne({ where: { code: code } });
  }

  static async getAllSurat(request) {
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
    const offset = (request.page - 1) * request.pageSize;
    const { count, rows } = await SuratModel.findAndCountAll({
      where: whereClause,
      limit: request.pageSize,
      offset: offset,
      order: [["id", request.order_by]],
    });

    return {
      totalItems: count,
      suratList: rows,
      currentPage: request.page,
      paginationInfo: {
        currentPage: request.page,
        totalPages: Math.ceil(count / request.limit),
        limit: request.pageSize,
      },
    };
  }

  static async getAllSuratAktif(faskes_uuid) {
    return await SuratModel.findAll({
      where: {
        [Op.and]: [
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            faskes_uuid: faskes_uuid,
          },
          {
            status: true,
          },
        ],
      },
    });
  }

  static async findSuratById(uuid) {
    return await SuratModel.findOne({ where: { uuid } });
  }

  static async updateSurat(surat, data) {
    const result = await db.transaction(async (tr) => {
      return await surat.update(
        data,
        {
          updatedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });

    return result;
  }

  static async exportSurat() {
    return await Surat.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async deleteSurat(surat) {
    const result = await db.transaction(async (tr) => {
      return await surat.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
    return result;
  }
}
