import { DataTypes } from "sequelize";
import db from "../config/database.js";

const Tarif = db.define(
  "Tarif",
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
    tindakan_uuid: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    jenis_tarif: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    organization_uuid: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    penjamin_uuid: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    komponen_tarif: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    tarif_layanan: {
      type: DataTypes.DOUBLE,
      allowNull: true,
    },
    persentase: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    total: {
      type: DataTypes.DOUBLE,
      allowNull: true,
    },
    kelasRuangan: {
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
    tableName: "tarif",
    indexes: [{ fields: ["name"] }],
    hooks: {
      beforeCreate: (tarif) => {
        tarif.createdAt = Math.floor(Date.now() / 1000);
        tarif.updatedAt = Math.floor(Date.now() / 1000);
      },
      beforeUpdate: (tarif) => {
        tarif.updatedAt = Math.floor(Date.now() / 1000);
      },
    },
  }
);

export default Tarif;
