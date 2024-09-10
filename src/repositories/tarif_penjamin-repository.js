import db from "../configurations/database.js";
import TarifPenjamin from "../models/tarif_penjamin-model.js";
import { Op } from "sequelize";


export default class TarifPenjaminRepository {
  static async addTarifPenjamin(data, transaction) {
    return await TarifPenjamin.create(data, { transaction });
  }

  static async getAllTarifPenjamin() {
    return await TarifPenjamin.findAll();
  }

  static async getTarifPenjaminByTarifUuids(tarifUuids) {
    return await TarifPenjamin.findAll({
      where: {
        tarif_uuid: {
          [Op.in]: tarifUuids,
        },
      },
    });
  }

  static async findTarifPenjaminByPenjaminId(tarif_uuid, penjamin_uuid) {
    return await TarifPenjamin.findOne({
      where: { tarif_uuid, penjamin_uuid },
    });
  }

  static async findTarifPenjaminByTarifId(tarif_uuid) {
    return await TarifPenjamin.findAll({
      where: { tarif_uuid },
    });
  }

  static async findTarifPenjaminById(uuid) {
    return await TarifPenjamin.findOne({ where: { uuid } });
  }

  static async updateTarifPenjamin(tarifPenjamin, data) {
    const result = await db.transaction(async (tr) => {
      return await tarifPenjamin.update(data, { transaction: tr });
    });

    return result;
  }

  static async exportTarifPenjamin() {
    return await TarifPenjamin.findAll();
  }

  static async deleteTarifPenjamin(tarifPenjamin) {
    const result = await db.transaction(async (tr) => {
      return await tarifPenjamin.destroy({ transaction: tr });
    });
    return result;
  }
}
