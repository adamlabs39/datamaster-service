import { Op } from "sequelize";
import db from "../configurations/database.js";
import Practitioner from "../models/practitioner-model.js";

export default class PractitionerRepository {
  static async addPractitioner(data, transaction) {
    return await Practitioner.create(data, { transaction });
  }

  static async getAllPractitioner(name = null) {
    let whereClause = { deletedAt: null };
    if (name) {
      whereClause.name = {
        [Op.iLike]: `%${name}%`,
      };
    }
    return await Practitioner.findAll({
      where: whereClause,
    });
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
