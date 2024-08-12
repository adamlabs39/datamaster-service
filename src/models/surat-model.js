import { DataTypes } from "sequelize";
import db from "../configurations/database.js";

// Surat atau General Consent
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
      unique: true,
      allowNull: false,
    },
    // name: {
    //   type: DataTypes.STRING(255),
    //   allowNull: false,
    // },
    // kategori_surat: {
    //   type: DataTypes.STRING(255),
    //   allowNull: false,
    // },
    isi_surat: {
      type: DataTypes.STRING(500),
      allowNull: false,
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
    tableName: "general_consent",
    // indexes: [{ fields: ["name"] }],
  }
);

export default Surat;
