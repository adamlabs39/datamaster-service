import { Op } from "sequelize";
import db from "../configurations/database.js";
import Province from "../models/province-model.js";

export default class ProvinceRepository {

  /**
   * 
   * @param {Array<{code: string, name: string}>} provinces 
   */
  static async saveAll(provinces){
    await db.transaction(async tr => {
      await Province.bulkCreate(provinces, {
        transaction: tr
      })
    });
  }

  static async addProvince(data) {
    const result = await db.transaction(async (tr) => {
      return await Province.create(data, { transaction: tr });
    });
    return result;
  }

  static async getAllProvince() {
    return await Province.findAll();
  }

  static async getAllProvincePaginate(name = null, page = 1, limit = 10) {
    let whereClause = {};

    if (name) {
      whereClause.name = {
        [Op.iLike]: `%${name}%`,
      };
    }

    const offset = (page - 1) * limit;
    const { count, rows } = await Province.findAndCountAll({
      where: whereClause,
      limit: limit,
      offset: offset,
    });

    return {
      totalItems: count,
      provinceList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async findProvinceById(id) {
    return await Province.findOne({ where: { id } });
  }

  static async findProvinceByCode(code) {
    return await Province.findOne({ where: { code } });
  }

  static async findProvinceByName(name) {
    return await Province.findOne({
      where: { name: { [Op.iLike]: `%${name}%` } },
    });
  }

  static async updateProvince(province, data) {
    const result = await db.transaction(async (tr) => {
      return await province.update(data, { transaction: tr });
    });
    return result;
  }

  static async deleteProvince(province) {
    const result = await db.transaction(async (tr) => {
      return await province.destory({ transaction: tr });
    });

    return result;
  }
}
