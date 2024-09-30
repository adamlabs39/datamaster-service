import { Op } from "sequelize";
import db from "../configurations/database.js";
import Snomed from "../models/snomed-model.js";

export default class SnomedRepository {
  static async addSnomed(data) {
    const result = await db.transaction(async (tr) => {
      return await Snomed.create(data, { transaction: tr });
    });

    return result;
  }

  static async getAllSnomed(name = null, page = 1, limit = 10) {
    let whereClause = {
      deletedAt: null,
    };

    if (name) {
      whereClause.name = {
        [Op.iLike]: `%${name}%`,
      };
    }

    const offset = (page - 1) * limit;
    const { count, rows } = await Snomed.findAndCountAll({
      where: whereClause,
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      snomedList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllSnomedByUuids(uuids) {
    return await Snomed.findAll({
      where: { uuid: Array.from(uuids) },
      attributes: ["uuid", "code", "name"],
    });
  }

  static async getSnomedByName(name) {
    return await Snomed.findOne({
      where: { name: name },
      attributes: ["uuid", "code", "name"],
    });
  }

  static async findSnomedById(uuid) {
    return await Snomed.findOne({ where: { uuid } });
  }

  static async findSnomedByCode(code) {
    return await Snomed.findOne({ where: { code: code } });
  }

  static async updateSnomed(Snomed, data) {
    const result = await db.transaction(async (tr) => {
      return await Snomed.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });

    return result;
  }

  static async deleteSnomed(Snomed) {
    const result = await db.transaction(async (tr) => {
      return await Snomed.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });

    return result;
  }

  static async getAllSnomedAktif() {
    return await Snomed.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportSnomed() {
    return await Snomed.findAll({
      where: {
        deletedAt: null,
      },
    });
  }
}
