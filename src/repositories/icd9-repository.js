import { Op } from "sequelize";
import sequelizeInstance from "@adameds/model-sdk/instance";
import ICD9 from "../models/icd9-model.js";
import { Icd9Model } from "@adameds/model-sdk/datamaster";
import { BaseRePosiotry } from "./base-repository.js";

export default class ICD9Repository extends BaseRePosiotry {


  /**
   * 
   * @param {string} uuid 
   * @returns {Promise<Icd9Model | null>}
   */
  static async findByUuid(uuid) {
    const icd9 = await ICD9.findOne({
      where: {
        [Op.and]: [
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            uuid: uuid,
          },
        ],
      },
    });
    if (icd9) return icd9.toJSON();
    else return null;
  }

  static async findAllBynameIn(nameList) {

    const icd9List = await ICD9.findAll({
      where: {
        [Op.and]: [
          {
            name: {
              [Op.in]: nameList,
            }
          },
          {
            deletedAt: {
              [Op.is]: null,
            }
          }
        ]
      },
    });

    if(icd9List.length === 0) {
      return [];
    } else return icd9List.map(icd9 => icd9.toJSON());
  }

  static async findByName(name) {
    const idcd10 = await ICD9.findOne({
      where: {
        name: name,
      },
    });

    if (!idcd10) {
      return null;
    } else return idcd10.toJSON();
  } 
  static async addICD9(data) {
    const result = await sequelizeInstance.transaction(async (tr) => {
      return await ICD9.create(data, { transaction: tr });
    });

    return result;
  }

  static async getAllICD9(name = null, page = 1, limit = 10) {
    let whereClause = {
      deletedAt: null,
    };

    if (name) {
      whereClause.name = {
        [Op.iLike]: `%${name}%`,
      };
    }

    const offset = (page - 1) * limit;
    const { count, rows } = await ICD9.findAndCountAll({
      where: whereClause,
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      icd9List: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllICD9ByUuids(uuids) {
    return await ICD9.findAll({
      where: { uuid: Array.from(uuids) },
      attributes: ["uuid", "code", "name"],
    });
  }

  static async getICD9ByName(name) {
    return await ICD9.findOne({
      where: { name: name },
      attributes: ["uuid", "code", "name"],
    });
  }

  static async findICD9ById(uuid) {
    return await ICD9.findOne({ where: { uuid } });
  }

  static async findICD9ByCode(code) {
    return await ICD9.findOne({ where: { code: code } });
  }

  static async updateICD9(icd9, data) {
    const result = await sequelizeInstance.transaction(async (tr) => {
      return await icd9.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });

    return result;
  }

  static async deleteICD9(icd9) {
    const result = await sequelizeInstance.transaction(async (tr) => {
      return await icd9.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });

    return result;
  }

  static async getAllICD9Aktif() {
    return await ICD9.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportICD9() {
    return await ICD9.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  /**
   * 
   * @param {Array<{uuid: uuid | string, code: string, name: string, status: boolean}>} icd9s 
   * @returns { Promise<void> }
   */
  static async saveAll(icd9s){
    return sequelizeInstance.transaction(async tr => {
      await ICD9.bulkCreate(icd9s, { transaction: tr });
    })
  }
}
