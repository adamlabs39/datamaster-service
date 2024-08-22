import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Lokasi from "../models/lokasi-model.js";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";

export default class LokasiRepository {
  // Create a new Lokasi
  static async addLokasi(data) {
    const result = await db.transaction(async (tr) => {
      await this.findLokasiByCode(data.code);
      await this.findLokasiBySatuSehatId(data.satu_sehat_id);
      await this.findLokasiByOraganizationUuid(data.organization_uuid);
      const lokasi = await Lokasi.create(data, { transaction: tr });
      return lokasi;
    });
    return result;
  }

  // Get all Lokasi
  static async getAllLokasi(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Lokasi.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      lokasiList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a Lokasi by code
  static async findLokasiByCode(code) {
    const lokasi = await Lokasi.findOne({ where: { code: code } });
    if (lokasi) {
      throw new DatabaseException(`Code Lokasi sudah terdaftar`, 409);
    }

    return !lokasi;
  }
  // Find a Lokasi by satu sehat id
  static async findLokasiBySatuSehatId(satu_sehat_id) {
    const lokasi = await Lokasi.findOne({
      where: { satu_sehat_id: satu_sehat_id },
    });
    if (lokasi) {
      throw new DatabaseException(`Satu Sehat ID Lokasi sudah terdaftar`, 409);
    }

    return !lokasi;
  }
  // Find a Organ by organization UUID
  static async findLokasiByOraganizationUuid(organization_uuid) {
    const lokasi = await Lokasi.findOne({
      where: { organization_uuid: organization_uuid },
    });
    if (lokasi) {
      throw new DatabaseException(
        `Organization UUID Lokasi sudah terdaftar`,
        409
      );
    }

    return !lokasi;
  }

  // Find a Lokasi by UUID
  static async findLokasi(uuid) {
    const lokasi = await Lokasi.findOne({ where: { uuid } });
    if (!lokasi) {
      throw new NotFoundException();
    }
    return lokasi;
  }

  static async exportLokasi() {
    return await Lokasi.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importLokasi(data) {
    // proses input to db
    return true;
  }

  // Update a Lokasi by UUID
  static async updateLokasi(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const lokasi = await this.findLokasi(uuid);
      if (data.code) {
        if (data.code != lokasi.code) {
          await this.findLokasiByCode(data.code);
        }
      }
      if (data.satu_sehat_id) {
        if (data.satu_sehat_id != lokasi.satu_sehat_id) {
          await this.findLokasiBySatuSehatId(data.satu_sehat_id);
        }
      }

      if (data.organization_uuid) {
        if (data.organization_uuid != lokasi.organization_uuid) {
          await this.findLokasiByOraganizationUuid(data.organization_uuid);
        }
      }
      const updatedLokasi = await lokasi.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
      return updatedLokasi;
    });
    return result;
  }

  static async searchLokasi(query, page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Lokasi.findAndCountAll({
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
      lokasiList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllLokasiAktif() {
    return await Lokasi.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  // Delete a Lokasi by UUID
  static async deleteLokasi(uuid) {
    const result = await db.transaction(async (tr) => {
      const lokasi = await this.findLokasi(uuid);
      await lokasi.update(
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
