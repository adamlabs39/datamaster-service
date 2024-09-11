import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import NameTarifKomponen from "../models/name_tarif_komponen-model.js";

export default class NameTarifKomponenRepository {
  static async addNameTarifKomponen(data) {
    const result = await db.transaction(async (tr) => {
      return await NameTarifKomponen.create(data, { transaction: tr });
    });
    return result;
  }

  static async getAllNameTarifKomponen(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await NameTarifKomponen.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      nameTarifKomponenList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllTarifKomponenByUuids(tarifKomponenUuids) {
    return await NameTarifKomponen.findAll({
      where: { uuid: Array.from(tarifKomponenUuids) },
      attributes: ["uuid", "name"],
    });
  }

  static async findNameTarifKomponenByCode(code) {
    return await NameTarifKomponen.findOne({ where: { code } });
  }

  static async getAllNameTarifKomponenAktif() {
    return await NameTarifKomponen.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async findNameTarifKomponenById(uuid) {
    return await NameTarifKomponen.findOne({ where: { uuid } });
  }

  static async updateNameTarifKomponen(nameTarifKomponen, data) {
    const result = await db.transaction(async (tr) => {
      return await nameTarifKomponen.update(
        data,
        {
          updatedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });

    return result;
  }

  static async searchNameTarifKomponen(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await NameTarifKomponen.findAndCountAll({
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
      nameTarifKomponenList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async exportNameTarifKomponen() {
    return await NameTarifKomponen.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async deleteNameTarifKomponen(nameTarifKomponen) {
    const result = await db.transaction(async (tr) => {
      return await nameTarifKomponen.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
    return result;
  }
}
