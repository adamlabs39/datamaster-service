import { DataTypes } from "sequelize";
import db from "../configurations/database.js";
import Kabupaten from "./kabupaten-model.js";

const Kecamatan = db.define(
  "Kecamatan",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      unique: true,
      allowNull: false,
      primaryKey: true,
    },
    code: {
      type: DataTypes.STRING(255),
      unique: true,
      allowNull: false,
    },
    kabupaten_code: {
      type: DataTypes.STRING(255),
      allowNull: false,
      references: {
        model: Kabupaten,
        key: "code",
      },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
  },
  {
    tableName: "kecamatan",
    underscored: true,
    timestamps: false,
  }
);

export default Kecamatan;
