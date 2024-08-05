import { DataTypes } from "sequelize";
import db from "../config/database.js";

const Faskes = db.define(
  "Faskes",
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
      primaryKey: true,
      unique: true,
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
    tableName: "faskes",
    indexes: [
      {
        fields: ["name"],
      },
    ],
    hooks: {
      beforeCreate: (faskes) => {
        faskes.createdAt = Math.floor(Date.now() / 1000);
        faskes.updatedAt = Math.floor(Date.now() / 1000);
        faskes.deletedAt = null;
      },
      beforeUpdate: (faskes) => {
        faskes.updatedAt = Math.floor(Date.now() / 1000);
      },
    },
  }
);

export default Faskes;
