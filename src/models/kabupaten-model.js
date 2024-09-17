import { DataTypes } from "sequelize";
import db from "../configurations/database.js";
import Province from "./province-model.js";

const Kabupaten = db.define(
  "Kabupaten",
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
    provinsi_code: {
      type: DataTypes.STRING(255),
      allowNull: false,
      references: {
        model: Province,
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
    tableName: "kabupaten",
    underscored: true,
    timestamps: false,
  }
);

export default Kabupaten;
