import { Op } from "sequelize";
import db from "../configurations/database.js";
import Lokasi from "../models/lokasi-model.js";

export default class LokasiRepository {

  /**
   * 
   * @param {Array<Lokasi>} locationList 
   * 
   */
  static async saveAll(locationList, transaction){
    await Lokasi.bulkCreate(locationList, {transaction})
  }

  static async addLokasi(data) {
    const result = await db.transaction(async (tr) => {
      return await Lokasi.create(data, { transaction: tr });
    });
    return result;
  }

  static async getAllLokasi(name = null, page = 1, limit = 10, faskesUuid) {
    const whereClause = {
      deletedAt: null,
      faskes_uuid: faskesUuid,
    };

    if (name) {
      whereClause.name = { [Op.iLike]: `%${name}%` };
    }

    const offset = (page - 1) * limit;
    const { count, rows } = await Lokasi.findAndCountAll({
      where: whereClause,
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

  static async getAllLokasiByUuids(uuids) {
    return await Lokasi.findAll({
      where: {
        deletedAt: null,
        uuid: { [Op.in]: uuids },
      },
      attributes: ["uuid", "name"],
    });
  }

  static async getLokasiByName(name) {
    return await Lokasi.findOne({
      where: {
        deletedAt: null,
        name: name,
      },
      attributes: ["uuid", "name"],
    });
  }

  static async getLokasiNameByUuid(uuid) {
    return await Lokasi.findOne({ where: { uuid }, attributes: ["name"] });
  }

  static async findLokasiByCode(code) {
    return await Lokasi.findOne({ where: { code } });
  }

  static async findLokasiByCodeAntrianPoli(code_antrian_poli) {
    return await Lokasi.findOne({ where: { code_antrian_poli } });
  }

  static async findLokasiBySatuSehatId(satu_sehat_id) {
    return await Lokasi.findOne({
      where: { satu_sehat_id: satu_sehat_id },
    });
  }

  static async findLokasiByOraganizationUuid(org_id) {
    return await Lokasi.findOne({
      where: { org_id },
    });
  }

  static async findLokasiByUuid(uuid) {
    return await Lokasi.findOne({ where: { uuid } });
  }

  static async findLokasiByName(name) {
    return await Lokasi.findOne({ where: { name } });
  }

  static async exportLokasi() {
    return await Lokasi.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async updateLokasi(lokasi, data) {
    const result = await db.transaction(async (tr) => {
      return await lokasi.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });
    return result;
  }

  static async getAllLokasiAktif() {
    return await Lokasi.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async deleteLokasi(lokasi) {
    const result = await db.transaction(async (tr) => {
      return await lokasi.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
    return result;
  }
}
