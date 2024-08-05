import { DataTypes } from "sequelize";
import db from "../config/database.js";

const Tindakan = db.define(
  "Tindakan",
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
    SNOMED_uuid: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    ICD9_uuid: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    mode: {
      type: DataTypes.BOOLEAN,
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
    tableName: "tindakan",
    indexes: [{ fields: ["name"] }],
    hooks: {
      beforeCreate: (tindakan) => {
        tindakan.createdAt = Math.floor(Date.now() / 1000);
        tindakan.updatedAt = Math.floor(Date.now() / 1000);
      },
      beforeUpdate: (tindakan) => {
        tindakan.updatedAt = Math.floor(Date.now() / 1000);
      },
    },
  }
);

export default Tindakan;
