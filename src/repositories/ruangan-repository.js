import { Op, Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Ruangan from "../models/ruangan-model.js";
import KategoriRuangan from "../models/kategori_ruangan-model.js";

export default class RuanganRepository {

  /**
   * 
   * @param {Array<{}>} ruangans 
   */
  static async saveAll(ruangans) {
    await db.transaction(async tr => {
      await Ruangan.bulkCreate(ruangans, { transaction: tr });
    });
  }

  /**
   * 
   * @param {Array<string>} names 
   */
  static async findCategoryRoomByNameIn(faskesUuid, names){
    const ruangans = await KategoriRuangan.findAll({
      where: {
        [Op.and]: [
          {
            name: {
              [Op.in]: names
            },
          },
          {
            faskes_uuid: faskesUuid
          }
        ]
      }
    })
    if(ruangans.length !== 0){
      return ruangans.map(r => r.toJSON());
    }
    else {
      return []
    }
  }

  /**
   * 
   * @param {Array<{faskes_uuid: string | uuid, code: string, name: string, kategori_ruangan_uuid: string, kelas_ruangan: string, no_rm: string}>} ruangan 
   */
  static async saveAll(ruangan){
    await db.transaction(async tr => {
      await Ruangan.bulkCreate(ruangan, { transaction: tr  })
    })
  }



  static async addRuangan(data) {
    const result = await db.transaction(async (tr) => {
      return await Ruangan.create(data, { transaction: tr });
    });
    return result;
  }

  static async getAllRuangan(
    name = null,
    kategori_ruangan_uuid = null,
    kelas_ruangan = null,
    page = 1,
    limit = 10
  ) {
    let whereClause = { deletedAt: null };

    if (name) {
      whereClause.name = {
        [Sequelize.Op.iLike]: `%${name}%`,
      };
    }

    if (kategori_ruangan_uuid) {
      whereClause.kategori_ruangan_uuid = kategori_ruangan_uuid;
    }

    if (kelas_ruangan) {
      whereClause.kelas_ruangan = kelas_ruangan;
    }

    const offset = (page - 1) * limit;
    const { count, rows } = await Ruangan.findAndCountAll({
      where: whereClause,
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      ruanganList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllRuanganByUuids(allRuanganUuids) {
    return await Ruangan.findAll({
      where: { uuid: Array.from(allRuanganUuids) },
      attributes: ["uuid", "name", "kelas_ruangan", "kategori_ruangan_uuid"],
    });
  }

  static async getAllRuanganAktif() {
    return await Ruangan.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async findRuanganById(uuid) {
    return await Ruangan.findOne({ where: { uuid } });
  }

  static async findRuanganByCode(code) {
    return await Ruangan.findOne({ where: { code: code } });
  }

  static async updateRuangan(ruangan, data) {
    const result = await db.transaction(async (tr) => {
      return await ruangan.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });
    return result;
  }

  static async exportRuangan() {
    return await Ruangan.findAll({
      where: {
        deletedAt: null,
      },
      include: [
        {
          model: KategoriRuangan,
          as: "kategori_ruangan",
          required: false,
          where: {
            deletedAt: null,
          },
          attributes: ["uuid", "code", "name", "status"],
        },
      ],
    });
  }

  static async deleteRuangan(ruangan) {
    return await db.transaction(async (tr) => {
      return await ruangan.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
  }
}
