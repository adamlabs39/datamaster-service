import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import NotFoundException from "../errors/notfound-exception.js";
import ConflictException from "../errors/conflict-exception.js";
import MainMenu from "../models/main_menu-model.js";

export default class MainMenuRepository {
  static async addMainMenu(data) {
    const result = await db.transaction(async (tr) => {
      this.findMainMenuByName(data.name);
      const dataMainMenu = await MainMenu.create(data, { transaction: tr });
      return dataMainMenu;
    });

    return result;
  }

  // Find a MainMenu by code
  static async findMainMenuByName(name) {
    const data = await MainMenu.findOne({ where: { name: name } });
    if (data) {
      throw new ConflictException();
    }
    return !data;
  }

  static async getAllMainMenuAktif() {
    return await MainMenu.findAll();
  }

  static async exportMainMenu() {
    return await MainMenu.findAll();
  }

  static async getAllMainMenu(page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await MainMenu.findAndCountAll({
      limit: limit,
      offset: offset,
    });

    return {
      totalItems: count,
      mainMenuList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a MainMenu by UUID
  static async findMainMenu(id) {
    const data = await MainMenu.findOne({ where: { id } });
    if (!data) {
      throw new NotFoundException();
    }
    return data;
  }

  // Update a MainMenu by UUID
  static async updateMainMenu(id, data) {
    const result = await db.transaction(async (tr) => {
      const dataMainMenu = await this.findMainMenu(id);
      if (data.name) {
        if (data.name != dataMainMenu.name) {
          this.findMainMenuByName(data.name);
        }
      }
      const updatedMainMenu = await dataMainMenu.update(data, {
        transaction: tr,
      });
      return updatedMainMenu;
    });

    return result;
  }

  // Delete a MainMenu by UUID
  static async deleteMainMenu(id) {
    const result = await db.transaction(async (tr) => {
      const dataMainMenu = await this.findMainMenu(id);
      await dataMainMenu.update({ transaction: tr });

      return true;
    });

    return result;
  }

  static async restoreMainMenu(id) {
    const result = await db.transaction(async (tr) => {
      const dataMainMenu = await this.findMainMenu(id);
      await dataMainMenu.update({ transaction: tr });

      return true;
    });

    return result;
  }

  static async searchMainMenu(query, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await MainMenu.findAndCountAll({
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
      mainMenuList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }
}
