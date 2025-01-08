import { Sequelize, Transaction } from "sequelize";
import db from "../configurations/database.js";
import ActionMenu from "../models/action_menu-model.js";

export default class ActionMenuRepository {

  /**
   * 
   * @param {Array<ActionMenu>} actionMenuList 
   * @param { Transaction } transaction 
   */
  static async saveAll(actionMenuList, transaction){
    await ActionMenu.bulkCreate(actionMenuList, { transaction });
  }
  
  static async addActionMenu(data) {
    const result = await db.transaction(async (tr) => {
      const dataActionMenu = await ActionMenu.create(data, { transaction: tr });
      return dataActionMenu;
    });

    return result;
  }

  // Find a ActionMenu by code
  static async findActionMenuByCode(code) {
    return await ActionMenu.findOne({ where: { code: code } });
  }

  static async getAllActionMenuAktif() {
    return await ActionMenu.findAll();
  }

  static async exportActionMenu() {
    return await ActionMenu.findAll();
  }

  static async getAllActionMenu(page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await ActionMenu.findAndCountAll({
      limit: limit,
      offset: offset,
    });

    return {
      totalItems: count,
      actionMenuList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a ActionMenu by UUID
  static async findActionMenuById(id) {
    return await ActionMenu.findOne({ where: { id } });
  }

  static async updateActionMenu(actionMenu, data) {
    const result = await db.transaction(async (tr) => {
      const updatedActionMenu = await actionMenu.update(data, {
        transaction: tr,
      });
      return updatedActionMenu;
    });

    return result;
  }

  // Delete a ActionMenu by UUID
  static async deleteActionMenu(actionMenu) {
    const result = await db.transaction(async (tr) => {
      await actionMenu.update({ transaction: tr });
      return true;
    });

    return result;
  }

  static async restoreActionMenu(id) {
    const result = await db.transaction(async (tr) => {
      // const dataActionMenu = await this.findActionMenu(id);
      // await dataActionMenu.update({ transaction: tr });
      return true;
    });
    return result;
  }

  static async searchActionMenu(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await ActionMenu.findAndCountAll({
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
      actionMenuList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }
}
