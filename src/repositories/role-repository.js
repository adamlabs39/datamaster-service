import { Op } from "sequelize";
import db from "../configurations/database.js";
import Role from "../models/role-model.js";

export default class RoleRepository {
  static async addRole(data) {
    const result = await db.transaction(async (tr) => {
      return await Role.create(data, { transaction: tr });
    });
    return result;
  }

  static async getAllRole(name = null, page = 1, limit = 10) {
    let whereClause = {
      deletedAt: null,
    };

    if (name) {
      whereClause.name = {
        [Op.iLike]: `%${name}%`,
      };
    }

    const offset = (page - 1) * limit;
    const { count, rows } = await Role.findAndCountAll({
      where: whereClause,
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      roleList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllRoleAktif() {
    return await Role.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async findRoleById(uuid) {
    return await Role.findOne({ where: { uuid } });
  }

  static async findRoleByCode(code) {
    return await Role.findOne({ where: { code } });
  }

  static async updateRole(role, data) {
    const result = await db.transaction(async (tr) => {
      return await role.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        { transaction: tr }
      );
    });
    return result;
  }

  static async exportRole() {
    return await Role.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async deleteRole(role) {
    return await role.update(
      {
        deletedAt: Math.floor(Date.now() / 1000),
      },
      { transaction: tr }
    );
  }
}
