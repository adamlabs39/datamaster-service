import { AddressModel } from "@adameds/model-sdk/setting";
import { Transaction } from "sequelize";
import { BaseRePosiotry } from "./base-repository.js";

export class AddressRepository extends BaseRePosiotry {
  /**
   *
   * @param { Array<AddressModel> } addressList
   * @param { Transaction } tr
   */
  static async saveAll(addressList, tr) {
    await AddressModel.bulkCreate(addressList, { transaction: tr });
  }
}