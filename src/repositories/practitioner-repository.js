import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Practitioner from "../models/practitioner-model.js";

export default class PractitionerRepository {
  static async addPractitioner(data) {
    const result = await db.transaction(async (tr) => {
      return await Practitioner.create(data, { transaction: tr });
    });
    return result;
  }

  static async getAllPractitioner(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Practitioner.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      practitionerList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async findPractitionerById(uuid) {
    return await Practitioner.findOne({ where: { uuid } });
  }

  static async findPractitionerByCodeBpjs(code_bpjs) {
    return await Practitioner.findOne({
      where: { code_bpjs: code_bpjs },
    });
  }

  static async findPractitionerByCodeAntrian(code_antrian) {
    return await Practitioner.findOne({
      where: { code_antrian: code_antrian },
    });
  }

  static async findPractitionerBySatuSehatId(satu_sehat_id) {
    return await Practitioner.findOne({
      where: { satu_sehat_id: satu_sehat_id },
    });
  }

  static async findPractitionerByCodeNIK(nik) {
    return await Practitioner.findOne({
      where: { nik: nik },
    });
  }

  static async exportPractitioner() {
    return await Practitioner.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async updatePractitioner(practitioner, data) {
    const result = await db.transaction(async (tr) => {
      return await practitioner.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });
    return result;
  }

  static async getAllPractitionerAktif() {
    return await Practitioner.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async searchPractitioner(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Practitioner.findAndCountAll({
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
      practitionerList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async deletePractitioner(practitioner) {
    const result = await db.transaction(async (tr) => {
      return await practitioner.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
    return result;
  }
}
