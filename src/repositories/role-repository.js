import { Op } from "sequelize";
import sequelizeInstance from "@adameds/model-sdk/instance";
import { RoleModel } from "@adameds/model-sdk/datamaster";
import { BaseRePosiotry } from "./base-repository.js";
import { toEpochDate } from "../helpers/helper.js";

export default class RoleRepository extends BaseRePosiotry {


  /**
   * 
   * @param {string} name 
   * @param {string} faskes_uuid 
   * @returns {Promise<RoleModel>}
   */
  static async findByName(name, faskes_uuid){
    const role = await RoleModel.findOne({ 
      where: {
        name: name,
        faskes_uuid: faskes_uuid
      }
    });
    if(role) return role.toJSON();
    else return null;
  }



  /**
   * 
   * @param { Array<{faskes_uuid: uuid | string, name: string, permission: string, code: string}> } roleList 
   */
  static async saveAll(roleList){
    await sequelizeInstance.transaction(async tr => {
      await RoleModel.bulkCreate(roleList, {
        transaction: tr,
        returning: false
      });
    })
  }


  /**
   * 
   * @param {string} role 
   */
  static async save(role, transaction) {
    await RoleModel.create(role, { 
      transaction,
      returning: ["uuid", "faskes_uuid", "code", "name", "permissions", "status", "createdAt", "updatedAt", "deletedAt"]
     });
  }


  /**
   * 
   * @param {Array<string>} nameList 
   */
  static async finndAllRoleIn(faskesUuid, nameList){
    const roles = await RoleModel.findAll({
      where: {
        [Op.and]: [
          {
            name: {
              [Op.in]: nameList
            }
          },
          {
            faskes_uuid: faskesUuid
          }
        ]
      },
      returning: ["uuid", "faskes_uuid", "code", "name", "permissions", "status", "createdAt", "updatedAt", "deletedAt"]
    });
    if(roles.length !== 0 || roles) return roles.map(r => r.toJSON());
    else return [];
  }

  static async addRole(data) {
    const result = await sequelizeInstance.transaction(async (tr) => {
      return await RoleModel.create(data, 
        { 
          transaction: tr ,
          returning: false
        });
    });
    return result;
  }

  static async getAllRole(name = null, page = 1, limit = 10, order_by, faskes_uuid) {
    let whereClause = {
      [Op.and]: [
        {
          faskes_uuid: faskes_uuid
        },
        {
          deletedAt: {
            [Op.is]: null
          }
        }
      ]
    };

    if (name) {
      whereClause = {
        [Op.and]: [
          {
            faskes_uuid: faskes_uuid
          },
          {
            deletedAt: {
              [Op.is]: null
            }
          },
          {
            name: {
              [Op.iLike]: `%${name}%`
            }
          }
        ]
      };   
    }
    const offset = (page - 1) * limit;
    const { count, rows } = await RoleModel.findAndCountAll({
      where: whereClause,
      returning: ["uuid", "faskes_uuid", "code", "name", "permissions", "status", "createdAt", "updatedAt", "deletedAt"],
      limit: limit,
      offset: offset,
      order: [["id", order_by]],
    });
  return {
    data: rows.map(r => {
      const role = r.toJSON();
      role.permissions = JSON.parse(role.permissions)
      return role;
    }),
    properties: {
      total_item: count,
      total_page: Math.ceil(count / limit),
      current_page: page,
      limit: limit
    }
  };
}

  static async getAllRoleAktif() {
    return await RoleModel.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
      returning: ["uuid", "faskes_uuid", "code", "name", "permissions", "status", "createdAt", "updatedAt", "deletedAt"]
    });
  }

  static async findRoleById(uuid) {
    return await RoleModel.findOne({ 
      where: {
        uuid: uuid
      },
      returning: ["uuid", "faskes_uuid", "code", "name", "permissions", "status", "createdAt", "updatedAt", "deletedAt"]
    });
  }

  static async findRoleByCode(code) {
    return await RoleModel.findOne({ 
      where: {
        code: code
      },
      returning: ["uuid", "faskes_uuid", "code", "name", "permissions", "status", "createdAt", "updatedAt", "deletedAt"]
    });
  }

  static async updateRole(role, data) {
    const result = await sequelizeInstance.transaction(async (tr) => {
      return await role.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });
    return result;
  }

  static async exportRole(faskes_uuid) {
    return await RoleModel.findAll({
      where: {
        deletedAt: null,
        faskes_uuid: faskes_uuid
      },
      returning: ["uuid", "faskes_uuid", "code", "name", "permissions", "status", "createdAt", "updatedAt", "deletedAt"]
    });
  }

  static async deleteRole(request) {
    request.deletedAt = toEpochDate(new Date());
    const affected = await RoleModel.update(request, {
      where: {
        uuid: request.uuid,
        deletedAt: {
          [Op.is]: null
        },
        faskes_uuid: request.faskes_uuid
      },
      returning: false
    });
    return affected[0];
  }
}
