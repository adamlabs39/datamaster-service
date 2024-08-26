import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import NotFoundException from "../errors/notfound-exception.js";
import ConflictException from "../errors/conflict-exception.js";
import SubMenu from "../models/sub_menu-model.js";

export default class SubMenuRepository {
  static async addSubMenu(data) {
    const result = await db.transaction(async (tr) => {
      const dataSubMenu = await SubMenu.create(data, { transaction: tr });
      return dataSubMenu;
    });

    return result;
  }

  // Find a SubMenu by code
  static async findSubMenuByCode(code) {
    const data = await SubMenu.findOne({ where: { code: code } });
    if (data) {
      throw new ConflictException();
    }
    return !data;
  }

  static async getAllSubMenuAktif() {
    return await SubMenu.findAll();
  }

  static async exportSubMenu() {
    return await SubMenu.findAll();
  }

  static async getAllSubMenu(page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await SubMenu.findAndCountAll({
      limit: limit,
      offset: offset,
    });

    return {
      totalItems: count,
      subMenuList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a SubMenu by UUID
  static async findSubMenu(id) {
    const data = await SubMenu.findOne({ where: { id } });
    if (!data) {
      throw new NotFoundException();
    }
    return data;
  }

  // Update a SubMenu by UUID
  static async updateSubMenu(id, data) {
    const result = await db.transaction(async (tr) => {
      const dataSubMenu = await this.findSubMenu(id);
      const updatedSubMenu = await dataSubMenu.update(data, {
        transaction: tr,
      });
      return updatedSubMenu;
    });

    return result;
  }

  // Delete a SubMenu by UUID
  static async deleteSubMenu(id) {
    const result = await db.transaction(async (tr) => {
      const dataSubMenu = await this.findSubMenu(id);
      await dataSubMenu.update({ transaction: tr });

      return true;
    });

    return result;
  }

  static async restoreSubMenu(id) {
    const result = await db.transaction(async (tr) => {
      const dataSubMenu = await this.findSubMenu(id);
      await dataSubMenu.update({ transaction: tr });

      return true;
    });

    return result;
  }

  static async searchSubMenu(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await SubMenu.findAndCountAll({
      where: {
        name: {
          [Sequelize.Op.iLike]: `%${query}%`,
        },
      },
      limit: limit,
      offset: offset,
    });

    return {
      totalItems: count,
      subMenuList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }
}
