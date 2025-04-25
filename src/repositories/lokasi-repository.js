import { Op, QueryTypes, Transaction } from "sequelize";
import sequelizeInstance from "@adameds/model-sdk/instance";
import Lokasi from "../models/lokasi-model.js";
import { LokasiModel, PartOfLocationModel } from "@adameds/model-sdk/datamaster";
import { BaseRePosiotry } from "./base-repository.js";
import { toEpochDate } from "../helpers/helper.js";


LokasiModel.hasMany(PartOfLocationModel, {
  foreignKey: "faskes_uuid",
  constraints: false,
  sourceKey: "faskes_uuid",
});

PartOfLocationModel.belongsTo(LokasiModel, {
  foreignKey: "faskes_uuid",
  constraints: false,
  targetKey: "faskes_uuid",
});
export default class LokasiRepository extends BaseRePosiotry {



  /**
   * 
   * @param {{faskes_uuid: string, code: string}} request 
   * @returns 
   */
  static async findByCode(request) {
    let lokasi = await LokasiModel.findOne({
      where: {
        [Op.and]: [
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            code: request.code,
          },
          {
            faskes_uuid: request.faskes_uuid,
          },
        ],
      },
    });
    if (lokasi) return lokasi.toJSON();
    else return null;
  }




  /**
   *
   * @param {Array<string>} uuidList
   */
  static async findAllByUuidIn(uuidLis, faskes_uuid) {
    const lokasiList = await LokasiModel.findAll({
      where: {
        [Op.and]: [
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            uuid: {
              [Op.in]: uuidLis,
            },
          },
          {
            faskes_uuid: faskes_uuid,
          },
        ],
      },
    });
    if (lokasiList.length > 0) return lokasiList.map((l) => l.toJSON());
    else return [];
  }

  /**
   *
   * @param {string} name
   * @param { string } faskes_uuid
   * @returns {Promise<LokasiModel>}
   */
  static async findByName(name, faskes_uuid) {
    const location = await LokasiModel.findOne({
      where: {
        [Op.and]: [
          {
            faskes_uuid: faskes_uuid,
          },
          {
            name: name,
          },
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
        ],
      },
    });

    if (location) return location.toJSON();
    else return null;
  }

  /**
   *
   * @param {Array<Lokasi>} locationList
   *
   */
  static async saveAll(locationList, transaction) {
    await LokasiModel.bulkCreate(locationList, { transaction });
  }

  /**
   *
   * @param {Object} location
   * @param {Transaction} trsansaction
   */
  static async save(location, transaction) {
    await LokasiModel.create(location, { transaction });
  }

  static async addLokasi(data) {
    const result = await sequelizeInstance.transaction(async (tr) => {
      return await Lokasi.create(data, { transaction: tr });
    });
    return result;
  }

  /**
   * 
   * @param {string} faskes_uuid 
   * @returns {Promise<LokasiModel | null>}
   */
  static async findByFaskesUuid(faskes_uuid) {
    const lokasi = await LokasiModel.findOne({
      where: {
        [Op.and]: [
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            faskes_uuid: faskes_uuid,
          },
        ],
      },
    });
    if (lokasi) return lokasi.toJSON();
    else return null;
  }

  static async getAllLokasi(request) {
    let whereClause = {
      deletedAt: {
        [Op.is]: null
      },
      faskes_uuid: request.faskes_uuid
    };
    if(request.name) whereClause.name = { [Op.iLike]: `%${request.name}%`}

    const { count, rows } = await LokasiModel.findAndCountAll({
      where: whereClause,
      limit: request.limit,
      offset: request.offset - 1,
      order: [["id", request.order_by]],
      distinct: ["code"],
      include: [
        {
          model: PartOfLocationModel,
          where: whereClause,
          required: false,
          order: [["id", request.order_by]]
        },
      ],
    });

    let locationList  = [];
    rows.forEach((l) => {
      const lokasi = l.toJSON();
      delete lokasi.PartOfLokasiModels;
      locationList.push(lokasi);
      l.toJSON().PartOfLokasiModels.forEach(p => locationList.push(p));
    })

    return {
      data: locationList,
      properties: {
        total_item: locationList.length,
        total_pages: Math.ceil(count / request.limit),
        limit: request.limit,
        current_page: request.offset,
      },
    };
  }

  static async getAllLokasiByUuids(uuids) {
    return await LokasiModel.findAll({
      where: {
        deletedAt: null,
        uuid: { [Op.in]: uuids },
      },
      attributes: ["uuid", "name"],
    });
  }

  static async getLokasiByName(name) {
    return await LokasiModel.findOne({
      where: {
        deletedAt: null,
        name: name,
      },
      attributes: ["uuid", "name"],
    });
  }

  static async getLokasiNameByUuid(uuid) {
    return await LokasiModel.findOne({ where: { uuid }, attributes: ["name"] });
  }

  static async findLokasiByCode(code) {
    return await LokasiModel.findOne({ where: { code } });
  }

  static async findLokasiByCodeAntrianPoli(code_antrian_poli) {
    return await LokasiModel.findOne({ where: { code_antrian_poli } });
  }

  static async findLokasiBySatuSehatId(satu_sehat_id) {
    return await LokasiModel.findOne({
      where: { satu_sehat_id: satu_sehat_id },
    });
  }

  static async findLokasiByOraganizatioIhsNumber(organization_ihs_number) {
    return await LokasiModel.findOne({
      where: { organization_ihs_number },
    });
  }

  static async findLokasiByUuid(uuid) {
    return await LokasiModel.findOne({ where: { uuid } });
  }

  static async findLokasiByName(name) {
    return await LokasiModel.findOne({ where: { name } });
  }

  static async exportLokasi() {
    return await LokasiModel.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async update(lokasi, transaction) {
    lokasi.updatedAt = toEpochDate(new Date());
    const afectedRow = await LokasiModel.update(lokasi, {
      where: {
        [Op.and]: [
          {
            uuid: lokasi.uuid,
          },
          {
            faskes_uuid: lokasi.faskes_uuid,
          },
        ],
      },
      transaction: transaction,
    });
    return afectedRow[0];
  }

  static async getAllLokasiAktif(request) {
    let whereClause;
    LokasiModel.hasMany(PartOfLocationModel, {
      foreignKey: "faskes_uuid",
      constraints: false,
      sourceKey: "faskes_uuid",
    });

    PartOfLocationModel.belongsTo(LokasiModel, {
      foreignKey: "faskes_uuid",
      constraints: false,
      targetKey: "faskes_uuid",
    });
    if (request.name !== null) {
      whereClause = {
        [Op.and]: [
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            faskes_uuid: request.faskes_uuid,
          },
          {
            name: {
              [Op.iLike]: `%${request.name}%`,
            },
          },
          {
            status: request.isActive,
          },
        ],
      };
    } else {
      whereClause = {
        [Op.and]: [
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            faskes_uuid: request.faskes_uuid,
          },
          {
            status: request.isActive,
          },
        ],
      };
    }

    const { count, rows } = await LokasiModel.findAndCountAll({
      where: whereClause,
      limit: request.limit,
      offset: request.offset - 1,
      order: [["id", request.order_by]],
      include: [
        {
          model: PartOfLocationModel,
          required: true,
        },
      ],
    });
    return {
      data: rows.map((l) => {
        let resp = [];
        const lokasi = l.toJSON();
        delete lokasi.PartOfLokasiModels;
        resp.push(lokasi);
        if (l.toJSON().PartOfLokasiModels?.length >= 0) {
          l.toJSON().PartOfLokasiModels.forEach((p) => {
            resp.push(p);
          });
        }
        return resp;
      })[0],
      properties: {
        total_item: count + 1,
        total_pages: Math.ceil((count + 1) / request.limit),
        limit: request.limit,
        current_page: request.offset,
      },
    };
  }

  static async deleteLokasi(lokasi) {
    const result = await sequelizeInstance.transaction(async (tr) => {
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
