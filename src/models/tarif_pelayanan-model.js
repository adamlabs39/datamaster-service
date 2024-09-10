import { DataTypes } from "sequelize";
import db from "../configurations/database.js";
import { uuidv7 } from "uuidv7";

const TarifPelayanan = db.define(
  "TarifPelayanan",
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
    tarif_uuid: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    unit_pelayanan: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "tarif_pelayanan",
    underscored: true,
    timestamps: false,
  }
);

export default TarifPelayanan;
