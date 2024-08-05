import { DataTypes } from "sequelize";
import db from "../config/database.js";

const Surat = db.define(
  "Surat",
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
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    kategori_surat: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    isi_surat: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    organization_uuid: {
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
    tableName: "surat",
    indexes: [{ fields: ["name"] }],
    hooks: {
      beforeCreate: (surat) => {
        surat.createdAt = Math.floor(Date.now() / 1000);
        surat.updatedAt = Math.floor(Date.now() / 1000);
      },
      beforeUpdate: (surat) => {
        surat.updatedAt = Math.floor(Date.now() / 1000);
      },
    },
  }
);

export default Surat;
