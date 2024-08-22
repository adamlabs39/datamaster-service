import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Practitioner from "../models/practitioner-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";

export default class PractitionerRepository {
  // Create a new Practitioner
  static async addPractitioner(data) {
    const result = await db.transaction(async (tr) => {
      await this.findPractitionerByCodeBpjs(data.code_bpjs);
      await this.findPractitionerByCodeAntrian(data.code_antrian);
      await this.findPractitionerBySatuSehatId(data.satu_sehat_id);
      await this.findPractitionerByCodeNIK(data.nik);
      const practitioner = await Practitioner.create(data, { transaction: tr });
      return practitioner;
    });
    return result;
  }

  // Get all Practitioner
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

  // Find a Practitioner by UUID
  static async findPractitioner(uuid) {
    const practitioner = await Practitioner.findOne({ where: { uuid } });
    if (!practitioner) {
      throw new NotFoundException();
    }
    return practitioner;
  }

  // Find a Practitioner by code
  static async findPractitionerByCodeBpjs(code_bpjs) {
    const practitioner = await Practitioner.findOne({ where: { code_bpjs: code_bpjs } });
    if (practitioner) {
      throw new DatabaseException(`Code BPJS sudah terdaftar`, 409);
    }

    return !practitioner;
  }

  // Find a Practitioner by code antrian
  static async findPractitionerByCodeAntrian(code_antrian) {
    const practitioner = await Practitioner.findOne({
      where: { code_antrian: code_antrian },
    });
    if (practitioner) {
      throw new DatabaseException(`Code antrian sudah terdaftar`, 409);
    }

    return !practitioner;
  }

  // Find a Practitioner by code antrian
  static async findPractitionerBySatuSehatId(satu_sehat_id) {
    const practitioner = await Practitioner.findOne({
      where: { satu_sehat_id: satu_sehat_id },
    });
    if (practitioner) {
      throw new DatabaseException(`Satu sehat id Antrian sudah terdaftar`, 409);
    }

    return !practitioner;
  }

  // Find a Practitioner by code antrian
  static async findPractitionerByCodeNIK(NIK) {
    const practitioner = await Practitioner.findOne({
      where: { nik: NIK },
    });
    if (practitioner) {
      throw new DatabaseException(`NIK sudah terdaftar`, 409);
    }

    return !practitioner;
  }

  static async exportPractitioner() {
    return await Practitioner.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  // Update a Practitioner by UUID
  static async updatePractitioner(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const practitioner = await this.findPractitioner(uuid);
      if (data.code_bpjs) {
        await this.findPractitionerByCodeBpjs(data.code_bpjs);
      }

      if (data.code_antrian) {
        await this.findPractitionerByCodeAntrian(data.code_antrian);
      }

      if (data.satu_sehat_id) {
        await this.findPractitionerBySatuSehatId(data.satu_sehat_id);
      }

      if (data.nik) {
        await this.findPractitionerByCodeNIK(data.nik);
      }

      const updatedPractitioner = await practitioner.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedPractitioner;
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

  // Delete a Practitioner by UUID
  static async deletePractitioner(uuid) {
    const result = await db.transaction(async (tr) => {
      const Practitioner = await this.findPractitioner(uuid);
      await Practitioner.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
      return true;
    });
    return result;
  }

  static async restorePractitioner(uuid) {
    const result = await db.transaction(async (tr) => {
      const Practitioner = await this.findPractitioner(uuid);
      await Practitioner.update(
        {
          deletedAt: null,
        },
        { transaction: tr }
      );
      return true;
    });
    return result;
  }
}
