import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Dokter from "../models/dokter-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";

export default class DokterRepository {
  // Create a new Dokter
  static async addDokter(data) {
    const result = await db.transaction(async (tr) => {
      await this.findDokterByCodeBpjs(data.code_bpjs);
      await this.findDokterByCodeAntrian(data.code_antrian);
      await this.findDokterBySatuSehatId(data.satu_sehat_id);
      await this.findDokterByCodeNIK(data.nik);
      const dokter = await Dokter.create(data, { transaction: tr });
      return dokter;
    });
    return result;
  }

  // Get all Dokter
  static async getAllDokter(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Dokter.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      dokterList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a Dokter by UUID
  static async findDokter(uuid) {
    const dokter = await Dokter.findOne({ where: { uuid } });
    if (!dokter) {
      throw new NotFoundException(`Dokter with UUID ${uuid} not found`, 404);
    }
    return dokter;
  }

  // Find a Dokter by code
  static async findDokterByCodeBpjs(code_bpjs) {
    const dokter = await Dokter.findOne({ where: { code_bpjs: code_bpjs } });
    if (dokter) {
      throw new DatabaseException(`Code BPJS sudah terdaftar`, 409);
    }

    return !dokter;
  }

  // Find a Dokter by code antrian
  static async findDokterByCodeAntrian(code_antrian) {
    const dokter = await Dokter.findOne({
      where: { code_antrian: code_antrian },
    });
    if (dokter) {
      throw new DatabaseException(`Code antrian sudah terdaftar`, 409);
    }

    return !dokter;
  }

  // Find a Dokter by code antrian
  static async findDokterBySatuSehatId(satu_sehat_id) {
    const dokter = await Dokter.findOne({
      where: { satu_sehat_id: satu_sehat_id },
    });
    if (dokter) {
      throw new DatabaseException(`Satu sehat id Antrian sudah terdaftar`, 409);
    }

    return !dokter;
  }

  // Find a Dokter by code antrian
  static async findDokterByCodeNIK(NIK) {
    const dokter = await Dokter.findOne({
      where: { nik: NIK },
    });
    if (dokter) {
      throw new DatabaseException(`NIK sudah terdaftar`, 409);
    }

    return !dokter;
  }

  static async exportDokter() {
    return await Dokter.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importDokter(data) {
    // proses input to db
    return true;
  }

  // Update a Dokter by UUID
  static async updateDokter(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const dokter = await this.findDokter(uuid);
      if (data.code_bpjs) {
        await this.findDokterByCodeBpjs(data.code_bpjs);
      }

      if (data.code_antrian) {
        await this.findDokterByCodeAntrian(data.code_antrian);
      }

      if (data.satu_sehat_id) {
        await this.findDokterBySatuSehatId(data.satu_sehat_id);
      }

      if (data.nik) {
        await this.findDokterByCodeNIK(data.nik);
      }

      const updatedDokter = await dokter.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedDokter;
    });
    return result;
  }

  static async getAllDokterAktif() {
    return await Dokter.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async searchDokter(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Dokter.findAndCountAll({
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
      dokterList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Delete a Dokter by UUID
  static async deleteDokter(uuid) {
    const result = await db.transaction(async (tr) => {
      const dokter = await this.findDokter(uuid);
      await dokter.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
      return true;
    });
    return result;
  }

  static async restoreDokter(uuid) {
    const result = await db.transaction(async (tr) => {
      const dokter = await this.findDokter(uuid);
      await dokter.update(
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
