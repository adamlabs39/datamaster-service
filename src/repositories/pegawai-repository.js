import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";
import Pegawai from "../models/pegawai-model.js";

export default class PegawaiRepository {
  // Create a new Pegawai
  static async addPegawai(data) {
    const result = await db.transaction(async (tr) => {
      await this.findPegawaiBySatuSehatId(data.satu_sehat_id);
      await this.findPegawaiByNIK(data.nik);
      const pegawai = await Pegawai.create(data, { transaction: tr });
      return pegawai;
    });
    return result;
  }

  // Find a Pegawai by code
  static async findPegawaiBySatuSehatId(satu_sehat_id) {
    const pegawai = await Pegawai.findOne({
      where: { satu_sehat_id: satu_sehat_id },
    });
    if (pegawai) {
      throw new DatabaseException(`Satu Sehat ID Pegawai sudah terdaftar`, 409);
    }

    return !pegawai;
  }
  // Find a Pegawai by NIK
  static async findPegawaiByNIK(nik) {
    const pegawai = await Pegawai.findOne({
      where: { nik: nik },
    });
    if (pegawai) {
      throw new DatabaseException(`NIK Pegawai sudah terdaftar`, 409);
    }

    return !pegawai;
  }

  static async getAllPegawaiAktif() {
    return await Pegawai.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  // Get all Pegawai
  static async getAllPegawai(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Pegawai.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      pegawaiList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a Pegawai by UUID
  static async findPegawai(uuid) {
    const pegawai = await Pegawai.findOne({ where: { uuid } });
    if (!pegawai) {
      throw new NotFoundException();
    }
    return pegawai;
  }

  static async exportPegawai() {
    return await Pegawai.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  // Update a Pegawai by UUID
  static async updatePegawai(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const pegawai = await this.findPegawai(uuid);

      if (data.code) {
        await this.findPegawaiBySatuSehatId(data.satu_sehat_id);
      }

      if (data.NIK) {
        await this.findPegawaiByNIK(data.NIK);
      }

      const updatedPegawai = await Pegawai.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        {
          transaction: tr,
        }
      );
      return updatedPegawai;
    });
    return result;
  }

  static async searchPegawai(query, page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Pegawai.findAndCountAll({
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
      pegawaiList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Delete a Pegawai by UUID
  static async deletePegawai(uuid) {
    const result = await db.transaction(async (tr) => {
      const pegawai = await this.findPegawai(uuid);
      await pegawai.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
      return true;
    });
    return result;
  }
}
