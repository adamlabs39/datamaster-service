import { DataTypes } from "sequelize";
import db from "../configurations/database.js";
import { uuidv7 } from "uuidv7";

const Practitioner = db.define(
  "Practitioner",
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
      allowNull: false,
    },
    pegawai_uuid: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    sip: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    str: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    code_bpjs: {
      type: DataTypes.STRING(255),
      unique: true,
      allowNull: false,
    },
    satu_sehat_id: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    file_sign: {
      type: DataTypes.BLOB,
      allowNull: true,
    },
    is_doctor: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },
    code_antrian_dokter: {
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
    tableName: "practitioner",
    underscored: true,
    timestamps: false,
  }
);

export default Practitioner;
