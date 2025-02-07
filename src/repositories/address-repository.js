import { AddressModel } from "@adameds/model-sdk/setting";
import { Op, Transaction } from "sequelize";
import { BaseRePosiotry } from "./base-repository.js";
import { toEpochDate } from "../helpers/helper.js";

export class AddressRepository extends BaseRePosiotry {


  /**
   * 
   * @param {AddressModel} addressModel 
   * @param {Transaction} transaction 
   * @returns {Promise<number>}
   */
  static async update(addressModel, transaction){
    addressModel.deletedAt = toEpochDate(new Date());
    const affected = await AddressModel.update(addressModel, {
      transaction: transaction,
      where: {
        [Op.and]: [
          {
            faskesUuid: addressModel.faskesUuid
          },
          {
            uuid: addressModel.uuid
          }
        ]
      }
    });
    return affected[0];
  }


  /**
   *
   * @param { Array<AddressModel> } addressList
   * @param { Transaction } tr
   */
  static async saveAll(addressList, tr) {
    await AddressModel.bulkCreate(addressList, { transaction: tr });
  }
}