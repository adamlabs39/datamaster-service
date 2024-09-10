import { Op } from "sequelize";
import db from "../configurations/database.js";
import TarifPelayanan from "../models/tarif_pelayanan-model.js";

export default class TarifPelayananRepository {
  // static async addTarifPelayanan(data) {
  //   const result = await db.transaction(async (tr) => {
  //     return await TarifPelayanan.create(data, { transaction: tr });
  //   });
  //   return result;
  // }

  static async addTarifPelayanan(data, transaction) {
    return await TarifPelayanan.create(data, { transaction });
  }

  static async getAllTarifPelayanan() {
    return await TarifPelayanan.findAll();
  }

  static async findTarifPelayananByUnit(tarif_uuid, noPelayanan) {
    return await TarifPelayanan.findOne({
      where: { unit_pelayanan: noPelayanan, tarif_uuid },
    });
  }

  static async findTarifPelayananByTarifId(tarif_uuid) {
    return await TarifPelayanan.findAll({
      where: { tarif_uuid },
    });
  }

  static async findTarifPelayananById(uuid) {
    return await TarifPelayanan.findOne({ where: { uuid } });
  }

  static async updateTarifPelayanan(tarifPelayanan, data) {
    const result = await db.transaction(async (tr) => {
      return await tarifPelayanan.update(data, { transaction: tr });
    });

    return result;
  }

  static async getTarifPelayananByTarifUuids(tarifUuids) {
    return await TarifPelayanan.findAll({
      where: {
        tarif_uuid: {
          [Op.in]: tarifUuids,
        },
      },
    });
  }

  static async exportTarifPelayanan() {
    return await TarifPelayanan.findAll();
  }

  static async deleteTarifPelayanan(tarifPelayanan) {
    const result = await db.transaction(async (tr) => {
      return await tarifPelayanan.destroy({ transaction: tr });
    });
    return result;
  }
}
