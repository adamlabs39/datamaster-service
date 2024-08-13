import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";
import Nakes from "../models/nakes-model.js";

export default class NakesRepository {
  // Create a new Nakes
  static async addNakes(data) {
    const result = await db.transaction(async (tr) => {
      await this.findNakesBySatuSehatId(data.satu_sehat_id);
      await this.findNakesByNIK(data.NIK);
      const nakes = await Nakes.create(data, { transaction: tr });
      return nakes;
    });
    return result;
  }

  // Find a Nakes by code
  static async findNakesBySatuSehatId(satu_sehat_id) {
    const nakes = await Nakes.findOne({
      where: { satu_sehat_id: satu_sehat_id },
    });
    if (nakes) {
      throw new DatabaseException(`Satu Sehat ID Nakes sudah terdaftar`, 409);
    }

    return !nakes;
  }
  // Find a Nakes by NIK
  static async findNakesByNIK(nik) {
    const nakes = await Nakes.findOne({
      where: { NIK: nik },
    });
    if (nakes) {
      throw new DatabaseException(`NIK Nakes sudah terdaftar`, 409);
    }

    return !nakes;
  }

  static async getAllNakesAktif() {
    return await Nakes.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  // Get all Nakes
  static async getAllNakes(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Nakes.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      nakesList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a Nakes by UUID
  static async findNakes(uuid) {
    const nakes = await Nakes.findOne({ where: { uuid } });
    if (!nakes) {
      throw new NotFoundException(`Nakes with UUID ${uuid} not found`, 404);
    }
    return nakes;
  }

  static async exportNakes() {
    return await Nakes.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importNakes(data) {
    // proses input to db
    return true;
  }

  // Update a Nakes by UUID
  static async updateNakes(uuid, data) {
    const result = await db.transaction(async (tr) => {
      const nakes = await this.findNakes(uuid);

      if (data.code) {
        await this.findNakesBySatuSehatId(data.satu_sehat_id);
      }

      if (data.NIK) {
        await this.findNakesByNIK(data.NIK);
      }

      const updatedNakes = await nakes.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        {
          transaction: tr,
        }
      );
      return updatedNakes;
    });
    return result;
  }

  static async searchNakes(query, page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Nakes.findAndCountAll({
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
      NakesList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Delete a Nakes by UUID
  static async deleteNakes(uuid) {
    const result = await db.transaction(async (tr) => {
      const nakes = await this.findNakes(uuid);
      await nakes.update(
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
