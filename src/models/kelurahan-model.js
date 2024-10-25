import { DataTypes } from "sequelize";
import db from "../configurations/database.js";
import Kecamatan from "./kecamatan-model.js";

const Kelurahan = db.define(
  "Kelurahan",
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
    kecamatan_code: {
      type: DataTypes.STRING(255),
      allowNull: false,
      references: {
        model: Kecamatan,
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
    tableName: "kelurahan",
    underscored: true,
    timestamps: false,
  }
);



export default Kelurahan;
