import { Op, Transaction, where } from "sequelize";
import sequelizeInstance from "@adameds/model-sdk/instance";
import Practitioner from "../models/practitioner-model.js";
import Pegawai from "../models/pegawai-model.js";
import { PegawaiModel, PractitionerModel } from "@adameds/model-sdk/datamaster";
import { BaseRePosiotry } from "./base-repository.js";

export default class PractitionerRepository extends BaseRePosiotry {


  static async findAll(request){
    PractitionerModel.hasOne(PegawaiModel, {
      constraints: false,
      foreignKey: "uuid",
      sourceKey: "pegawai_uuid"
    })

    PegawaiModel.belongsTo(PractitionerModel, {
      constraints: false,
      foreignKey: "uuid",
      targetKey: "pegawai_uuid"
    })
    let whereClause;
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

    if(request.is_doctor && request.name){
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

    if(request.is_doctor){
      whereClause = {
        [Op.and]: [
          {
            deletedAt: {
              [Op.is]: null
            }
          },
          {
            faskes_uuid: request.faskes_uuid
          },
          {
            is_doctor: request.is_doctor
          }
        ]
      }
    }


    const {count, rows} = await PractitionerModel.findAndCountAll({
      where: whereClause,
      limit: request.pageSize,
      offset: request.page - 1,
      include: [
        {
          model: PegawaiModel,
          required: true
        }
      ]
    })

    return{
      data: rows.map(p => {
        let pr = p.toJSON();
        pr.poli_pelayanan = JSON.parse(p.toJSON().poli_pelayanan);
        delete pr.PegawaiModel;
        pr.pegawai = p.toJSON().PegawaiModel
        return pr;
      }),
      properties: {
        current_page: request.page,
        total_page: Math.ceil(count / request.pageSize),
        total_item: count,
      }
    }
  }


  /**
   * 
   * @param {{uuid: string, faskes_uuid: string}} request 
   */
  static async findByUuidIncludePractitionerPoli(request){
    PractitionerModel.hasOne(PegawaiModel, {
      constraints: false,
      foreignKey: "uuid",
      sourceKey: "pegawai_uuid"
    })

    PegawaiModel.belongsTo(PractitionerModel, {
      constraints: false,
      foreignKey: "uuid",
      targetKey: "pegawai_uuid"
    })

    const practitioner = await PractitionerModel.findOne({
      where: {
        [Op.and]: [
          {
            faskes_uuid: request.faskes_uuid
          },
          {
            uuid: request.uuid
          }
        ]
      },
      include: [
        {
          model: PegawaiModel,
          required: true
        }
      ]
    });
    if(practitioner){
      let p = practitioner.toJSON();
      delete p.PractitionerPoliModels;
      delete p.PegawaiModel;
      p.practitioner_poli = practitioner.toJSON().PractitionerPoliModels;
      p.pegawai = practitioner.toJSON().PegawaiModel;
      return p;
    }
    else return null;
  }



  /**
   * 
   * @param {Array<{}>} userList 
   * @param {Transaction} transaction 
   */
  static async saveAll(userList, transaction){
    await PractitionerModel.bulkCreate(userList, {transaction});
  }



  /**
   * 
   * @param {string} uuid 
   * @param {string} faskes_uuid 
   * @returns 
   */
  static async findByUuid(uuid, faskes_uuid) {
    const practitioenr = await PractitionerModel.findOne({
      where: {
        [Op.and]: [
          {
            uuid: uuid,
          },
          {
            faskes_uuid: faskes_uuid,
          },
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
        ],
      },
    });
    if(practitioenr) return practitioenr.toJSON();
    else return null;
  }

  /**
   *
   * @param {PractitionerModel} updateRequest
   * @param {Transaction} transaction
   * @returns
   */
  static async update(updateRequest, transaction) {
    updateRequest.updatedAt = Math.floor(Date.now() / 1000.0);
    const affectedRows = await PractitionerModel.update(updateRequest, {
      transaction: transaction,
      where: {
        [Op.and]: [
          {
            uuid: updateRequest.uuid,
          },
          {
            faskes_uuid: updateRequest.faskes_uuid,
          },
        ],
      },
    });
    return affectedRows[0];
  }

  /**
   *
   * @param {string} bpjsCode
   * @param {string} faskes_uuid
   * @returns {Promise<PractitionerModel>}
   */
  static async findByBpjsCode(bpjsCode, faskes_uuid) {
    const practitioner = await PractitionerModel.findOne({
      attributes: ["uuid", "faskes_uuid", "pegawai_uuid", "sip", "str", "code_bpjs", "satu_sehat_id", "is_doctor", "code_antrian_dokter", "status", "createdAt", "updatedAt", "deletedAt"],
      where: {
        [Op.and]: [
          {
            code_bpjs: bpjsCode,
          },
          {
            faskes_uuid: faskes_uuid,
          },
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
        ],
      },
    });
    if (practitioner) return practitioner.toJSON();
    else return null;
  }

  static async getAllPractitioner(faskes_uuid) {
    return await Practitioner.findAll({
      where: {
        [Op.and]: [
          {
            faskes_uuid: faskes_uuid,
          },
          {
            deletedAt: {
              [Op.is]: null,
            },
          },
        ],
      },
    });
  }

  /**
   * 
   * @param {{uuid: string, faskes_uuid: string}} request 
   * @returns 
   */
  static async findByUuid(request) {
    const practitioner = await PractitionerModel.findOne({
      where: {
        [Op.and]: [
          {
            uuid: request.uuid
          },
          {
            faskes_uuid: request.faskes_uuid
          },
          {
            deletedAt: {
              [Op.is]: null
            }
          }
        ]
      }
    });
    if(practitioner) {
     const pr = practitioner.toJSON(); 
     pr.poli_pelayanan = JSON.parse(practitioner.toJSON().poli_pelayanan);
     return pr;
    }
    else return null;
  }

  static async findPractitionerByCodeBpjs(code_bpjs) {
    return await Practitioner.findOne({
      where: { code_bpjs: code_bpjs },
    });
  }

  static async findPractitionerByCodeAntrian(code_antrian) {
    return await Practitioner.findOne({
      where: { code_antrian: code_antrian },
    });
  }

  static async findPractitionerBySatuSehatId(satu_sehat_id) {
    return await Practitioner.findOne({
      where: { satu_sehat_id: satu_sehat_id },
    });
  }

  static async findPractitionerByCodeNIK(nik) {
    return await Practitioner.findOne({
      where: { nik: nik },
    });
  }

  static async exportPractitioner() {
    // tambahkan detail pegawai
    return await Practitioner.findAll({
      where: {
        deletedAt: null,
      },
      include: [
        {
          model: Pegawai,
          as: "Pegawai", // Optional: specify alias if needed
          required: true, // Ensures only Practitioners with associated Pegawai are included
          attributes: ["name", "nik", "tipe", "tanggal_lahir", "gender"],
        },
      ],
    });
  }

  static async getAllPractitionerAktif(request) {
    let whereClause = {
      deletedAt: {
        [Op.is]: null,
      },
      faskes_uuid: request.faskes_uuid,
    };
    if (request.name) whereClause.name = `%${request.name}$`;
    if (request.is_doctor) whereClause.is_doctor = request.is_doctor;

    const practitionerList =  await PractitionerModel.findAll({
      where: whereClause,
      include: [
        {
          model: PegawaiModel,
          required: false,
          as: "pegawai",
          attributes: ["name", "nik", "tipe", "tanggal_lahir", "gender"],
        },
      ],
      order: [["id", request.order_by]],
    });
    if(practitionerList){
      return practitionerList.map(p => {
        let pr = p.toJSON();
        pr.poli_pelayanan = JSON.parse(p.toJSON().poli_pelayanan);
        return pr
      })
    }
    else return [];
  }

  static async deletePractitioner(practitioner) {
    const result = await sequelizeInstance.transaction(async (tr) => {
      return await practitioner.update(
        {
          deletedAt: Math.floor(Date.now() / 1000),
        },
        { transaction: tr }
      );
    });
    return result;
  }
}
