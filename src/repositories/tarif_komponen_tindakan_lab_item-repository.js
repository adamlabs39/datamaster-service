import db from "../configurations/database.js";
import TarifKomponenTindakanLabItem from "../models/tarif_komponen_tindakan_lab_item-model.js";

export default class TarifKomponenTindakanLabItemRepository {
  static async addTarifKomponenTindakanLabItem(data, transaction) {
    // const result = await db.transaction(async (tr) => {
    //   return await TarifKomponenTindakanLabItem.create(data, {
    //     transaction: tr,
    //   });
    // });
    // return result;
    return await TarifKomponenTindakanLabItem.create(data, { transaction });
  }

  static async getAllTarifKomponenTindakanLabItem() {
    return await TarifKomponenTindakanLabItem.findAll();
  }

  static async findTarifKomponenTindakanLabItemByTarifId(tarif_uuid) {
    return await TarifKomponenTindakanLabItem.findAll({
      where: { tarif_uuid },
    });
  }

  static async findTarifKomponenTindakanLabItemById(uuid) {
    return await TarifKomponenTindakanLabItem.findOne({ where: { uuid } });
  }

  static async updateTarifKomponenTindakanLabItem(
    tarifKomponenTindakanLabItem,
    data
  ) {
    const result = await db.transaction(async (tr) => {
      return await tarifKomponenTindakanLabItem.update(data, {
        transaction: tr,
      });
    });

    return result;
  }

  static async exportTarifKomponenTindakanLabItem() {
    return await TarifKomponenTindakanLabItem.findAll();
  }

  static async deleteTarifKomponenTindakanLabItem(
    tarifKomponenTindakanLabItem
  ) {
    const result = await db.transaction(async (tr) => {
      return await tarifKomponenTindakanLabItem.destroy({ transaction: tr });
    });
    return result;
  }
}
