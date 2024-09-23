import { Op, Sequelize } from "sequelize";
import db from "../configurations/database.js";
import PractitionerPoli from "../models/practitioner_poli-model.js";

export default class PractitionerPoliRepository {
  static async addPractitionerPoli(data, transaction) {
    return await PractitionerPoli.create(data, { transaction });
  }

  static async getAllPractitionerPoli(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await PractitionerPoli.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      practitionerPoliList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async findPractitionerPoliById(uuid) {
    return await PractitionerPoli.findOne({ where: { uuid } });
  }

  static async getPractitionerPoliNameByUuid(uuid) {
    return await PractitionerPoli.findOne({
      where: { uuid },
    });
  }

  static async getAllPractitionerPoliByPractitionerUuids(uuids) {
    return await PractitionerPoli.findAll({
      where: {
        deletedAt: null,
        practitioner_uuid: { [Op.in]: uuids },
      },
    });
  }
  static async getAllPractitionerPoliByPractitionerUuid(uuid) {
    return await PractitionerPoli.findAll({
      where: {
        deletedAt: null,
        practitioner_uuid: uuid,
      },
      attributes: ["uuid", "lokasi_uuid"],
    });
  }

  static async exportPractitionerPoli() {
    return await PractitionerPoli.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async updatePractitionerPoli(practitionerPoli, data) {
    const result = await db.transaction(async (tr) => {
      return await practitionerPoli.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });
    return result;
  }

  static async getAllPractitionerPoliAktif() {
    return await PractitionerPoli.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async searchPractitionerPoli(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await PractitionerPoli.findAndCountAll({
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
      practitionerPoliList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async deletePractitionerPoli(practitionerPoli) {
    const result = await db.transaction(async (tr) => {
      return await practitionerPoli.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
    return result;
  }
}
