import db from "../configurations/database.js";
import TarifKomponenTindakanPoli from "../models/tarif_komponen_tindakan_poli-model.js";
import { Op } from "sequelize";

export default class TarifKomponenTindakanPoliRepository {
  static async addTarifKomponenTindakanPoli(data, transaction) {
    return await TarifKomponenTindakanPoli.create(data, { transaction });
  }

  static async getTarifTindakanPoliByTarifUuids(tarifUuids) {
    return await TarifKomponenTindakanPoli.findAll({
      where: {
        tarif_uuid: {
          [Op.in]: tarifUuids,
        },
      },
    });
  }

  static async getTarifTindakanPoliByTarifUuid(tarifUuid) {
    return await TarifKomponenTindakanPoli.findAll({
      where: { tarif_uuid: tarifUuid },
    });
  }

  static async getAllTarifKomponenTindakanPoli() {
    return await TarifKomponenTindakanPoli.findAll();
  }

  static async findTarifKomponenTindakanPoliByTarifId(tarif_uuid) {
    return await TarifKomponenTindakanPoli.findAll({
      where: { tarif_uuid },
    });
  }

  static async findTarifKomponenTindakanPoliById(uuid) {
    return await TarifKomponenTindakanPoli.findOne({ where: { uuid } });
  }

  static async updateTarifKomponenTindakanPoli(
    tarifKomponenTindakanPoli,
    data
  ) {
    const result = await db.transaction(async (tr) => {
      return await tarifKomponenTindakanPoli.update(data, { transaction: tr });
    });

    return result;
  }

  static async exportTarifKomponenTindakanPoli() {
    return await TarifKomponenTindakanPoli.findAll();
  }

  static async deleteTarifKomponenTindakanPoli(tarifKomponenTindakanPoli) {
    const result = await db.transaction(async (tr) => {
      return await tarifKomponenTindakanPoli.destroy({ transaction: tr });
    });
    return result;
  }
}
