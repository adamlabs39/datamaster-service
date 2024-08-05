import { DataTypes } from "sequelize";
import db from "../config/database.js";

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
      defaultValue: DataTypes.UUIDV4,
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
      allowNull: true,
    },
    code_antrian: {
      type: DataTypes.STRING(255),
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
    // jika input kode HFIS maka kouta_jkn required
    kuota_jkn: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    kuota_nonJkn: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    time_pelayanan: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    durasi_pelayanan: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    lokasi_uuid: {
      type: DataTypes.UUID,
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
    hooks: {
      beforeCreate: (dokter) => {
        dokter.createdAt = Math.floor(Date.now() / 1000);
        dokter.updatedAt = Math.floor(Date.now() / 1000);
      },
      beforeUpdate: (dokter) => {
        dokter.updatedAt = Math.floor(Date.now() / 1000);
      },
    },
  }
);

export default Dokter;
