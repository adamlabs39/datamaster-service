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

  static async updateTarifLab(tarifLab, data) {
    const result = await db.transaction(async (tr) => {
      return await tarifLab.update(data, { transaction: tr });
    });

    return result;
  }

  static async deleteTarifLab(TarifLab) {
    return await db.transaction(async (tr) => {
      return await TarifLab.destroy({ transaction: tr });
    });
  }
}
