import { Op } from "sequelize";
import sequelizeInstance from "@adameds/model-sdk/instance";
import { FaskesModel, LokasiModel } from "@adameds/model-sdk/datamaster";
import { BaseRePosiotry } from "./base-repository.js";

export default class FaskesRepository extends BaseRePosiotry {
  static async findByUuid(uuid) {
    const faskes = await FaskesModel.findOne({
      where: {
        [Op.and]: [
          {
            uuid: uuid
          },
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
        ],
      },
    });

    if(faskes) return faskes.toJSON();
    else return null;
  }

  /**
   *
   * @param {Array<{uuid: uuid | string, code: string, name: string, status: boolean}>} faskeses
   */
  static async saveAll(faskeses, transaction) {
    await FaskesModel.bulkCreate(faskeses, { transaction });
  }

  static async addFaskes(data, transaction) {
    return await FaskesModel.create(data, { transaction });
  }

  static async findFaskesByCode(code) {
    return await FaskesModel.findOne({ where: { code: code } });
  }

  static async getAllFaskesAktif() {
    return await FaskesModel.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportFaskes() {
    return await FaskesModel.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async getAllFaskes(name = null, page = 1, limit = 10) {
    let whereClause = {
      deletedAt: null,
    };

    if (name) {
      whereClause = {
        [Op.and]: [
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            name: {
              [Op.iLike]: `%${name}%`,
            },
          },
        ],
      };
    }

    const offset = (page - 1) * limit;
    const { count, rows } = await FaskesModel.findAndCountAll({
      where: whereClause,
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      faskesList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async findFaskesById(uuid) {
    return await FaskesModel.findOne({
      where: {
        [Op.and]: [
          {
            uuid: uuid,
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

  static async updateFaskes(faskes, data) {
    const result = await sequelizeInstance.transaction(async (tr) => {
      const updatedFaskes = await faskes.update(data, { updatedAt: Math.floor(Date.now() / 1000) }, { transaction: tr });
      return updatedFaskes;
    });
    return result;
  }

  static async deleteFaskes(faskes) {
    const result = await sequelizeInstance.transaction(async (tr) => {
      await faskes.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
      return true;
    });

    return result;
  }

  static async restoreFaskes(uuid) {
    const result = await sequelizeInstance.transaction(async (tr) => {
      return true;
    });

    return result;
  }

  static async findAllFaskesIncludePoliAndAddress(request) {
    FaskesModel.hasMany(LokasiModel, {
      constraints: false,
      foreignKey: "faskes_uuid",
      sourceKey: "uuid",
    });
    LokasiModel.belongsTo(FaskesModel, {
      constraints: false,
      foreignKey: "faskes_uuid",
      targetKey: "uuid",
    });
    let whereClause;
    if (request.search) {
      whereClause = {
        [Op.and]: [
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            name: {
              [Op.iLike]: `%${request.search}%`,
            },
          },
          {
            code: {
              [Op.iLike]: `%${request.search}%`,
            },
          },
        ],
      };
    }
    const { count, rows } = await FaskesModel.findAndCountAll({
      where: whereClause,
      limit: request.pageSize,
      offset: request.page,
      order: [["id", request.orderBy]],
      include: [
        {
          model: LokasiModel,
          required: false,
        },
      ],
    });
    if (count == 0) {
      return [];
    } else {
      return {
        faskesList: rows.map((faskes) => {
          let resp = faskes.toJSON();
          delete resp.LokasiModels;
          resp.poli = faskes.toJSON().LokasiModels;
          return resp;
        }),
        paginationInfo: {
          totalPage: Math.ceil(request.pageSize / count),
          totalItem: count,
          currentPage: request.page,
          limit: request.pageSize,
        },
      };
    }
  }
}
