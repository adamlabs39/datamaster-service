import db from "../configurations/database.js";
import TarifLab from "../models/tarif_lab-model.js";
import { Op } from "sequelize";

export default class TarifLabRepository {
  static async addTarifLab(data, transaction) {
    return await TarifLab.create(data, { transaction });
  }

  static async getAllTarifLab() {
    return await TarifLab.findAll();
  }

  static async getTarifLabByTarifUuid(tarifUuid) {
    return await TarifLab.findAll({
      where: { tarif_uuid: tarifUuid },
    });
  }

  static async getTarifLabByTarifUuids(tarifUuids) {
    return await TarifLab.findAll({
      where: {
        tarif_uuid: {
          [Op.in]: tarifUuids,
        },
      },
    });
  }

  static async findTarifLabById(uuid) {
    return await TarifLab.findOne({ where: { uuid } });
  }

  static async updateTarifLab(tarifLab, data, transaction) {
    return await tarifLab.update(data, { transaction });
  }

  static async deleteTarifLab(tarifLab, transaction) {
    return await tarifLab.destroy({ transaction });
  }

  static async deleteTarifLabByTarifUuid(tarifUuid, transaction) {
    return await TarifLab.destroy({
      where: {
        tarif_uuid: tarifUuid,
      },
      transaction: transaction,
    });
  }
}
