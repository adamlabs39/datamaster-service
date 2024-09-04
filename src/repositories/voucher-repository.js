import { Sequelize } from "sequelize";
import db from "../configurations/database.js";
import Voucher from "../models/Voucher-model.js";

export default class VoucherRepository {
  static async addVoucher(data) {
    const result = await db.transaction(async (tr) => {
      return await Voucher.create(data, { transaction: tr });
    });
    return result;
  }

  static async getAllVoucher(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Voucher.findAndCountAll({
      where: {
        deletedAt: null,
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      voucherList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async getAllVoucherAktif() {
    return await Voucher.findAll({
      where: {
        deletedAt: null,
        status: true,
      },
    });
  }

  static async exportVoucher() {
    return await Voucher.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async findVoucherById(uuid) {
    return await Voucher.findOne({ where: { uuid } });
  }

  static async findVoucherByCode(code) {
    return await Voucher.findOne({ where: { code } });
  }

  static async updateVoucher(voucher, data) {
    const result = await db.transaction(async (tr) => {
      return await voucher.update(
        data,
        {
          updatedAt: Math.floor(Date.now() / 1000),
        },
        {
          transaction: tr,
        }
      );
    });
    return result;
  }

  static async searchVoucher(query, page, limit) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Voucher.findAndCountAll({
      where: {
        deletedAt: null,
        name: {
          [Sequelize.Op.iLike]: `%${query}%`,
        },
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      voucherList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  static async deleteVoucher(voucher) {
    const result = await db.transaction(async (tr) => {
      return await voucher.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
    return result;
  }
}
