import { PartOfOrganizationModel } from "@adameds/model-sdk/datamaster";
import { Op, Transaction } from "sequelize";

export class PartOfOrganizationRepository {
  /**
   *
   * @param {string} name
   * @returns { Promise<PartOfOrganization> }
   */
  static async findByName(name) {
    const partOfOrg = await PartOfOrganizationModel.findOne({
      where: {
        [Op.and]: [
          {
            name: name,
          },
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
        ],
      },
    });
    if(partOfOrg) return partOfOrg.toJSON();
    else return null;
  }

  /**
   * 
   * @param {Object} partOfOrganization 
   * @param {Transaction} transaction 
   */
  static async save(partOfOrganization, transaction){
    await PartOfOrganizationModel.create(partOfOrganization, { transaction });
  }
  
  
    /**
     * 
     * @param {Array<{name: string, part_of: string}>} partOfOrganization 
     * @param {Transaction} transaction 
     */
  static async saveAll(partOfOrganizationList, transaction){
    await PartOfOrganizationModel.bulkCreate(partOfOrganizationList, { transaction });
  }
}
