import { PartOfLokasi } from "@adameds/model-sdk/datamaster";
import { Transaction } from "sequelize";

export class PartOfLocationRepository {

  /**
   * 
   * @param {Array<{}>} partOfLocationList 
   * @param {Transaction} transaction 
   */
  static async saveAll(partOfLocationList, transaction) {
    await PartOfLokasi.bulkCreate(partOfLocationList, { transaction });
  }
}
