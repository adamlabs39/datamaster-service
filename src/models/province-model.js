import { DataTypes } from "sequelize";
import db from "../configurations/database.js";

const Province = db.define(
  "Province",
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
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
  },
  {
    tableName: "provinsi",
    underscored: true,
    timestamps: false,
  }
);

export default Province;
