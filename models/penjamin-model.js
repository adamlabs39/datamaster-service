import { DataTypes } from "sequelize";
import db from "../config/database.js";

const Penjamin = db.define(
  "Penjamin",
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
    phone: {
      type: DataTypes.STRING(15),
      allowNull: true,
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: true,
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
    tableName: "penjamin",
    indexes: [{ fields: ["name"] }],
    hooks: {
      beforeCreate: (penjamin) => {
        penjamin.createdAt = Math.floor(Date.now() / 1000);
        penjamin.updatedAt = Math.floor(Date.now() / 1000);
      },
      beforeUpdate: (penjamin) => {
        penjamin.updatedAt = Math.floor(Date.now() / 1000);
      },
    },
  }
);

export default Penjamin;
