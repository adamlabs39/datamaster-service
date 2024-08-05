import { DataTypes } from "sequelize";
import db from "../config/database.js";

const Ruangan = db.define(
  "Ruangan",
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
    qty_bed: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    no_room: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    kategoriRuangan_uuid: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    kelasRuangan: {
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
    tableName: "ruangan",
    indexes: [{ fields: ["name"] }],
    hooks: {
      beforeCreate: (ruangan) => {
        ruangan.createdAt = Math.floor(Date.now() / 1000);
        ruangan.updatedAt = Math.floor(Date.now() / 1000);
      },
      beforeUpdate: (ruangan) => {
        ruangan.updatedAt = Math.floor(Date.now() / 1000);
      },
    },
  }
);

export default Ruangan;
