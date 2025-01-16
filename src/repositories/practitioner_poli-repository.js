import { Op, Sequelize, Transaction } from "sequelize";
import db from "../configurations/database.js";
import PractitionerPoli from "../models/practitioner_poli-model.js";
import { PractitionerPoliModel } from "@adameds/model-sdk/datamaster";

export default class PractitionerPoliRepository {


  /**
   * 
   * @param {Array<PractitionerPoliModel>} practitionerPoliList 
   * @param {Transaction} transaction 
   * @returns { Promise<void> } 
   */
  static async saveAll(practitionerPoliList, transaction){
    await PractitionerPoliModel.bulkCreate(practitionerPoliList, { transaction });
  }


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

  static async updatePractitionerPoli(practitionerPoli, data, transaction) {
    return await practitionerPoli.update(
      data,
      { updatedAt: Math.floor(Date.now() / 1000) },
      { transaction }
    );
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

  static async deletePractitionerPoli(practitionerPoli, transaction) {
    return await practitionerPoli.destroy({ transaction });
  }
}
