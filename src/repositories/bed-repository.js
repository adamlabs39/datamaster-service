import { Op, Sequelize } from "sequelize";
import NotFoundException from "../errors/notfound-exception.js";
import DatabaseException from "../errors/database-exception.js";
import Bed from "../models/bed-model.js";
import sequelizeInstance from "@adameds/model-sdk/instance";

export default class BedRepository {
  // Create a new Bed
  static async addBed(data) {
    const result = await sequelizeInstance.transaction(async (tr) => {
      const bed = await Bed.create(data, { transaction: tr });
      return bed;
    });
    return result;
  }

  static async getAllBedAktif(faskes_uuid) {
    return await Bed.findAll({
      where: {
        [Op.and]: [
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            status: true,
          },
          {
            faskes_uuid: faskes_uuid,
          },
        ],
      },
    });
  }

  // Get all Bed
  static async getAllBed(page = 1, limit = 10, faskes_uuid) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Bed.findAndCountAll({
      where: {
        [Op.and]: [
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            faskes_uuid: faskes_uuid,
          },
        ],
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      bedList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Find a Bed by UUID
  static async findBed(uuid) {
    const bed = await Bed.findOne({ where: { uuid } });
    if (!bed) {
      throw new NotFoundException();
    }
    return bed;
  }

  static async exportBed() {
    return await Bed.findAll({
      where: {
        deletedAt: null,
      },
    });
  }

  static async importBed(data) {
    // proses input to db
    return true;
  }

  // Update a Bed by UUID
  static async updateBed(uuid, data) {
    const result = await sequelizeInstance.transaction(async (tr) => {
      const bed = await this.findBed(uuid);

      const updatedBed = await bed.update(
        data,
        { updatedAt: Math.floor(Date.now() / 1000) },
        {
          transaction: tr,
        }
      );
      return updatedBed;
    });
    return result;
  }

  static async searchBed(name, page, limit, faskes_uuid) {
    const offset = (page - 1) * limit;
    const { count, rows } = await Bed.findAndCountAll({
      where: {
        [Op.and]: [
          {
            name: {
              [Op.iLike]: `%${name}%`,
            },
          },
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
          {
            faskes_uuid: faskes_uuid,
          },
        ],
      },
      limit: limit,
      offset: offset,
      order: [["createdAt", "DESC"]],
    });

    return {
      totalItems: count,
      bedList: rows,
      currentPage: page,
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit: limit,
      },
    };
  }

  // Delete a Bed by UUID
  static async deleteBed(uuid) {
    const result = await sequelizeInstance.transaction(async (tr) => {
      const bed = await this.findBed(uuid);
      await bed.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
      return true;
    });
    return result;
  }
}
