import { DataTypes } from "sequelize";
import db from "../config/database.js";

const ICD9 = db.define(
  "ICD9",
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
    code: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    status: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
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
    tableName: "icd9",
    indexes: [{ fields: ["name"] }],
    hooks: {
      beforeCreate: (icd9) => {
        icd9.createdAt = Math.floor(Date.now() / 1000);
        icd9.updatedAt = Math.floor(Date.now() / 1000);
      },
      beforeUpdate: (icd9) => {
        icd9.updatedAt = Math.floor(Date.now() / 1000);
      },
    },
  }
);

export default ICD9;
