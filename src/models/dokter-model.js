import { DataTypes } from "sequelize";
import db from "../configurations/database.js";
import { uuidv7 } from "uuidv7";

const Dokter = db.define(
  "Dokter",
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
    // kode HFIS
    code_bpjs: {
      type: DataTypes.STRING(255),
      unique: true,
      allowNull: false,
    },
    code_antrian: {
      type: DataTypes.STRING(255),
      unique: true,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(25),
      allowNull: true,
    },
    SIP: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    STR: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    lokasi_uuid: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    satu_sehat_id: {
      type: DataTypes.STRING(255),
      unique: true,
      allowNull: false,
    },
    NIK: {
      type: DataTypes.STRING(255),
      unique: true,
      allowNull: false,
    },
    tanggal_lahir: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    gender: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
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
    tableName: "dokter",
    indexes: [
      {
        fields: ["name"],
      },
    ],
  }
);

export default Dokter;
