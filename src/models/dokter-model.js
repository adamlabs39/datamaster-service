import { DataTypes } from "sequelize";
import db from "../configurations/database.js";
import { uuidv7 } from "uuidv7";

const Practitioner = db.define(
  "Practitioner",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      unique: true,
      allowNull: false,
    },
    uuid: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv7(),
      unique: true,
      primaryKey: true,
      allowNull: false,
    },
    faskes_uuid: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    sip: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    str: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    // kode HFIS
    code_bpjs: {
      type: DataTypes.STRING(255),
      unique: true,
      allowNull: false,
    },
    satu_sehat_id: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    // code_antrian: {
    //   type: DataTypes.STRING(255),
    //   unique: true,
    //   allowNull: false,
    // },
    // name: {
    //   type: DataTypes.STRING(255),
    //   allowNull: false,
    // },
    // title: {
    //   type: DataTypes.STRING(25),
    //   allowNull: true,
    // },

    // lokasi_uuid: {
    //   type: DataTypes.UUID,
    //   allowNull: false,
    // },

    // nik: {
    //   type: DataTypes.STRING(255),
    //   unique: true,
    //   allowNull: false,
    // },
    // tanggal_lahir: {
    //   type: DataTypes.DATEONLY,
    //   allowNull: false,
    // },
    // gender: {
    //   type: DataTypes.STRING(100),
    //   allowNull: false,
    // },
    status: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.BIGINT,
      defaultValue: Math.floor(Date.now() / 1000),
    },
    updatedAt: {
      type: DataTypes.BIGINT,
      defaultValue: Math.floor(Date.now() / 1000),
    },
    deletedAt: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
  },
  {
    tableName: "practitioner",
    underscored: true,
  }
);

export default Practitioner;
