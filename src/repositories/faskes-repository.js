import { Op, where } from "sequelize";
import db from "../configurations/database.js";
import Faskes from "../models/faskes-model.js";
import Lokasi from "../models/lokasi-model.js";

export default class FaskesRepository {

  /**
   * 
   * @param {Array<{uuid: uuid | string, code: string, name: string, status: boolean}>} faskeses 
   */
  static async saveAll(faskeses){
    await db.transaction(async tr => {
      await Faskes.bulkCreate(faskeses, { transaction: tr });
    })
  }

  static async addFaskes(data) {
    const result = await db.transaction(async (tr) => {
      const faskes = await Faskes.create(data, { transaction: tr });
      return faskes;
    });

    return result;
  }

  static async findFaskesByCode(code) {
    return await Faskes.findOne({ where: { code: code } });
  }

  static async getAllFaskesAktif() {
    return await Faskes.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportFaskes() {
    return await Faskes.findAll({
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
      whereClause.name = {
        [Op.iLike]: `%${name}%`,
      };
    }

    const offset = (page - 1) * limit;
    const { count, rows } = await Faskes.findAndCountAll({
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
    return await Faskes.findOne({ where: { uuid } });
  }

  static async updateFaskes(faskes, data) {
    const result = await db.transaction(async (tr) => {
      const updatedFaskes = await faskes.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedFaskes;
    });
    return result;
  }

  static async deleteFaskes(faskes) {
    const result = await db.transaction(async (tr) => {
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
    const result = await db.transaction(async (tr) => {
      return true;
    });

    return result;
  }


  static async findAllFaskesIncludePoliAndAddress(page, pageSize, orderBy){
    Faskes.hasMany(Lokasi, {
      constraints: false,
      foreignKey: "faskes_uuid",
      sourceKey: "uuid"
    });
    Lokasi.belongsTo(Faskes, {
      constraints: false,
      foreignKey: "faskes_uuid",
      targetKey: "uuid",
    })
    const { count, rows } = await Faskes.findAndCountAll({
      where: {
        deletedAt: {
          [Op.is]: null
        }
      },
      limit: pageSize,
      offset: page,
      order: [["id", orderBy]],
      include: [
        {
          model: Lokasi,
          required: true
        }
      ]
    });
    if(count == 0) {
      return []
    }
    else {
      return {
        faskesList: rows.map(faskes => {
          let resp = faskes.toJSON();
          delete resp.Lokasis;
          resp.poli = faskes.toJSON().Lokasis
          return resp;
        }),
        paginationInfo: {
          totalPage: Math.ceil(pageSize/count),
          totalItem: count,
          currentPage: page,
          limit: pageSize
        },
      }
    }
  }
}
