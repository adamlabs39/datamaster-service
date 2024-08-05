import { DataTypes } from "sequelize";
import db from "../config/database.js";

const KategoriRuangan = db.define(
  "KategoriRuangan",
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
    tableName: "kategoriRuangan",
    indexes: [{ fields: ["name"] }],
    hooks: {
      beforeCreate: (kategoriRuangan) => {
        kategoriRuangan.createdAt = Math.floor(Date.now() / 1000);
        kategoriRuangan.updatedAt = Math.floor(Date.now() / 1000);
      },
      beforeUpdate: (kategoriRuangan) => {
        kategoriRuangan.updatedAt = Math.floor(Date.now() / 1000);
      },
    },
  }
);

export default KategoriRuangan;
