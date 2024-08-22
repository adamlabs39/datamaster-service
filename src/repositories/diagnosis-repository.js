import { Sequelize } from "sequelize";
import Diagnosis from "../models/diagnosis-model.js";
import db from "../configurations/database.js";
import NotFoundException from "../errors/notfound-exception.js";

export default class DiagnosisRepository {
  // Create a new Diagnosis
  static async addDiagnosis(data) {
    const result = await db.transaction(async (tr) => {
      await this.findDiagnosisByCode(data.code);
      const diagnosis = await Diagnosis.create(data, { transaction: tr });
      return diagnosis;
    });

    return result;
    d;
  }

  static async exportDiagnosis() {
    return await Diagnosis.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importDiagnosis(data) {
    // proses input to db
    return true;
  }

  static async getAllDiagnosisAktif() {
    return await Diagnosis.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  // Get all Diagnosis
  static async getAllDiagnosis(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Diagnosis.findAndCountAll({
      where: {
        deletedAt: null,
      },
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

  // Find a Diagnosis by UUID
  static async findDiagnosis(uuid) {
    const diagnosis = await Diagnosis.findOne({ where: { uuid } });
    if (!diagnosis) {
      throw new NotFoundException();
    }
    return diagnosis;
  }

  // Find a Diagnosis by code
  static async findDiagnosisByCode(code) {
    const diagnosis = await Diagnosis.findOne({ where: { code: code } });
    if (diagnosis) {
      throw new DatabaseException(`Code Diagnosis sudah terdaftar`, 409);
    }

    return !diagnosis;
  }

  // Update a Diagnosis by UUID
  static async updateDiagnosis(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const diagnosis = await this.findDiagnosis(uuid);
      if (data.code) {
        if (data.code != diagnosis.code) {
          await this.findDiagnosisByCode(data.code);
        }
      }
      const updatedDiagnosis = await diagnosis.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        {
          transaction: tr,
        }
      );
      return updatedDiagnosis;
    });

    return result;
  }

  // Delete a Diagnosis by UUID
  static async deleteDiagnosis(uuid) {
    const result = await db.transaction(async (tr) => {
      const diagnosis = await this.findDiagnosis(uuid);

      await diagnosis.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );

      return true;
    });

    return result;
  }

  static async searchDiagnosis(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Diagnosis.findAndCountAll({
      where: {
        name: {
          [Sequelize.Op.iLike]: `%${query}%`,
        },
        deletedAt: null,
      },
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
}
