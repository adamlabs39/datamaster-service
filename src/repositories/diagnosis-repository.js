import { Op, Sequelize } from "sequelize";
import Diagnosis from "../models/diagnosis-model.js";
import db from "../configurations/database.js";

export default class DiagnosisRepository {
  static async addDiagnosis(data) {
    const result = await db.transaction(async (tr) => {
      return await Diagnosis.create(data, { transaction: tr });
    });

    return result;
  }

  static async exportDiagnosis() {
    return await Diagnosis.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async getAllDiagnosisAktif() {
    return await Diagnosis.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async getAllDiagnosis(name = null, page = 1, limit = 10) {
    let whereClause = {
      deletedAt: null,
    };

    if (name) {
      whereClause.name = {
        [Op.iLike]: `%${name}%`,
      };
    }
    const offset = (page - 1) * limit;
    const { count, rows } = await Diagnosis.findAndCountAll({
      where: whereClause,
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      diagnosisList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async findDiagnosisById(uuid) {
    return await Diagnosis.findOne({ where: { uuid } });
  }

  static async findDiagnosisByCode(code) {
    return await Diagnosis.findOne({ where: { code: code } });
  }

  static async updateDiagnosis(diagnosis, data) {
    const result = await db.transaction(async (tr) => {
      return await diagnosis.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        {
          transaction: tr,
        }
      );
    });

    return result;
  }

  static async deleteDiagnosis(diagnosis) {
    const result = await db.transaction(async (tr) => {
      return await diagnosis.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
    return result;
  }
}
