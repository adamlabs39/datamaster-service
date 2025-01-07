import { AddressModel } from "@adameds/model-sdk/setting";
import { Transaction } from "sequelize";

export class AddressRepository {
  /**
   *
   * @param { Array<AddressModel> } addressList
   * @param { Transaction } tr
   */
  static async saveAll(addressList, tr) {
    await AddressModel.bulkCreate(addressList, { transaction: tr });
  }
}
