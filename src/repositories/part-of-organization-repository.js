import { PartOfOrganizationModel } from "@adameds/model-sdk/datamaster";
import { Op, Transaction } from "sequelize";
import { toEpochDate } from "../helpers/helper.js";
export class PartOfOrganizationRepository {


  static async delete(partOfOrg, transaction){
    partOfOrg.deletedAt = toEpochDate(new Date());
    const affected = await PartOfOrganizationModel.update(partOfOrg, {
      transaction: transaction,
      where: {
        [Op.and]: [
          {
            faskes_uuid: partOfOrg.faskes_uuid
          },
          {
            uuid: partOfOrg.uuid
          },
        ]
      }
    });
    return affected[0];
  }


  static async findByUuid(faskes_uuid, uuid){
    const partOfOrg = await PartOfOrganizationModel.findOne({
      where: {
        [Op.and]: [
          {
            faskes_uuid: faskes_uuid
          },
          {
            uuid: uuid
          },
          {
            deletedAt: {
              [Op.is]: null
            }
          }
        ]
      }
    });
    if(partOfOrg) return partOfOrg.toJSON();
    else return null;
  }


  /**
   * 
   * @param {{limit: number | string, offset: number | string, name: string, faskes_uuid: string, order_by: string}} request 
   * @returns {Promise<{data: Array<{}>, properties: {total: number, total_page: number, current_page: number, limit: number}}>}
   */
  static async findAll(request){
    let whereClause = null;
    if(request.name){
      whereClause = {
        [Op.and]: [
          {
            name: {
              [Op.iLike]: `%${request.name}%`
            }
          },
          {
            deletedAt: {
              [Op.is]: null
            }
          },
          {
            faskes_uuid: request.faskes_uuid
          }
        ]
      }
    }
    else {
      whereClause = {
        [Op.and]: [
          {
            deletedAt: {
              [Op.is]: null
            }
          },
          {
            faskes_uuid: request.faskes_uuid
          }
        ]
      }
    }
    const {count, rows} = await PartOfOrganizationModel.findAndCountAll({
      where: whereClause,
      limit: request.limit,
      offset: request.offset - 1,
      order: [
        ["id", request.order_by]
      ],
      attributes: ["uuid", "name", "faskes_uuid", "code", "part_of", "createdAt", "updatedAt", "deletedAt"]
    });
    return {
      data : rows.map(p => p.toJSON()),
      properties: {
        total: count,
        total_page: Math.ceil(count / request.limit),
        current_page: request.offset,
        limit: request.limit
      }
    }
  }

  /**
   *
   * @param {string} name
   * @returns { Promise<PartOfOrganizationModel> }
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
