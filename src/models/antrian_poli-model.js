import { DataTypes } from "sequelize";
import db from "../configurations/database.js";
import { uuidv7 } from "uuidv7";

const AntrianPoli = db.define(
  "AntrianPoli",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      unique: true,
      allowNull: false,
    },
    uuid: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv7(),
      unique: true,
      primaryKey: true,
      allowNull: false,
    },
    faskes_uuid: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    lokasi_uuid: {
      type: DataTypes.UUID,
      unique: true,
      allowNull: true,
    },
    dokter_uuid: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    // jika input kode HFIS maka kouta_jkn required
    kuota_jkn: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    kuota_non_jkn: {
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
    tableName: "antrian_poli",
    indexes: [
      {
        fields: ["lokasi_uuid"],
      },
    ],
    underscored: true,
  }
);

export default AntrianPoli;
