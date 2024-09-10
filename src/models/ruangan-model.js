import { DataTypes } from "sequelize";
import db from "../configurations/database.js";
import { uuidv7 } from "uuidv7";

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
      defaultValue: () => uuidv7(),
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
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    no_room: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    kategori_ruangan_uuid: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    kelas_ruangan: {
      type: DataTypes.INTEGER,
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
    underscored: true,
    timestamps: false,
  }
);

export default Ruangan;
