import { DataTypes } from "sequelize";
import db from "../config/database.js";

const Lokasi = db.define(
  "Lokasi",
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
    code: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    code_bpjs: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    code_satuSehat: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(15),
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
    tableName: "lokasi",
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        fields: ["name"],
      },
    ],
    hooks: {
      beforeCreate: (lokasi) => {
        lokasi.createdAt = Math.floor(Date.now() / 1000);
        lokasi.updatedAt = Math.floor(Date.now() / 1000);
      },
      beforeUpdate: (lokasi) => {
        lokasi.updatedAt = Math.floor(Date.now() / 1000);
      },
    },
  }
);

export default Lokasi;
