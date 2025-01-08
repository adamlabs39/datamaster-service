import { Op } from "sequelize";
import db from "../configurations/database.js";
import Voucher from "../models/voucher-model.js";

export default class VoucherRepository {

  /**
   * @param {Array<Voucher>}
   */
  static async saveAll(voucherList, transaction){
    await Voucher.bulkCreate(voucherList, {transaction})
  }

  static async addVoucher(data) {
    const result = await db.transaction(async (tr) => {
      return await Voucher.create(data, { transaction: tr });
    });
    return result;
  }

  static async getAllVoucher(name = null, page = 1, limit = 10) {
    let whereClause = { deletedAt: null };
    if (name) {
      whereClause.name = {
        [Op.iLike]: `%${name}%`,
      };
    }
    const offset = (page - 1) * limit;
    const { count, rows } = await Voucher.findAndCountAll({
      where: whereClause,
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
