import { Op } from "sequelize";
import db from "../configurations/database.js";
import KategoriRuangan from "../models/kategori_ruangan-model.js";

export default class KategoriRuanganRepository {

  /**
   * 
   * @param {Array<{faskes_uuid: uuid | string, code: string, name: string, status: boolean}>} categories 
   */
  static async saveAll(categories){
    await db.transaction(async tr => {
      await KategoriRuangan.bulkCreate(categories, { transaction: tr });
    })
  }
  
  static async addKategoriRuangan(data) {
    const result = await db.transaction(async (tr) => {
      return await KategoriRuangan.create(data, {
        transaction: tr,
      });
    });
    return result;
  }

  static async getAllKategoriRuangan(name = null, page = 1, limit = 10) {
    let whereClause = { deletedAt: null };
    if (name) {
      whereClause.name = { [Op.iLike]: `%${name}%` };
    }
    const offset = (page - 1) * limit;
    const { count, rows } = await KategoriRuangan.findAndCountAll({
      where: whereClause,
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      kategoriRuanganList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllKategoriRuanganByUuids(uuids) {
    return await KategoriRuangan.findAll({
      where: { uuid: Array.from(uuids) },
      attributes: ["uuid", "name"],
    });
  }

  static async getKategoriRuanganByName(name) {
    return await KategoriRuangan.findOne({
      where: { name: name },
      attributes: ["uuid", "name"],
    });
  }

  static async exportKategoriRuangan() {
    return await KategoriRuangan.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async getAllKategoriRuanganAktif() {
    return await KategoriRuangan.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async findKategoriRuanganById(uuid) {
    return await KategoriRuangan.findOne({
      where: { uuid },
    });
  }

  static async findKategoriRuanganByCode(code) {
    return await KategoriRuangan.findOne({
      where: { code: code },
    });
  }

  static async updateKategoriRuangan(kategoriRuangan, data) {
    const result = await db.transaction(async (tr) => {
      return await kategoriRuangan.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        {
          transaction: tr,
        }
      );
    });
    return result;
  }

  static async deleteKategoriRuangan(kategoriRuangan) {
    const result = await db.transaction(async (tr) => {
      return await kategoriRuangan.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
    return result;
  }
}
