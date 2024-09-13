import { Op, Sequelize } from "sequelize";
import db from "../configurations/database.js";
import ItemGigi from "../models/item_gigi-model.js";
import KategoriGigiRepository from "./kategori_gigi-repository.js";

export default class ItemGigiRepository {
  static async addItemGigi(data) {
    const result = await db.transaction(async (tr) => {
      return await ItemGigi.create(data, { transaction: tr });
    });

    return result;
  }

  static async getAllItemGigi(query = null, page = 1, limit = 10) {
    const whereClause = {
      deletedAt: null,
    };

    if (query) whereClause.name = { [Op.iLike]: `%${query}%` };

    const offset = (page - 1) * limit;
    const { count, rows } = await ItemGigi.findAndCountAll({
      where: whereClause,
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      itemGigiList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }


  static async getKategoriGigiByUuid(uuid) {
    return await KategoriGigiRepository.findOne({ where: { uuid } });
  }

  static async findItemGigiByUuid(uuid) {
    return await ItemGigi.findOne({ where: { uuid } });
  }

  static async findItemGigiByCode(code) {
    return await ItemGigi.findOne({ where: { code: code } });
  }

  static async findItemGigiByDisplay(display) {
    return await ItemGigi.findOne({ where: { display } });
  }

  static async findItemGigiByName(name) {
    return await ItemGigi.findOne({ where: { name } });
  }

  static async updateItemGigi(itemGigi, data) {
    const result = await db.transaction(async (tr) => {
      return await itemGigi.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });

    return result;
  }

  static async deleteItemGigi(itemGigi) {
    const result = await db.transaction(async (tr) => {
      return await itemGigi.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });

    return result;
  }

  static async getAllItemGigiAktif() {
    return await ItemGigi.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportItemGigi() {
    return await ItemGigi.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async searchItemGigi(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await ItemGigi.findAndCountAll({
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
      itemGigiList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }
}
