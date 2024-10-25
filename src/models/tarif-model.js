import { DataTypes } from "sequelize";
import db from "../configurations/database.js";
import { uuidv7 } from "uuidv7";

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
      defaultValue: () => uuidv7(),
      unique: true,
      primaryKey: true,
      allowNull: false,
    },
    faskes_uuid: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    jenis_tarif: {
      type: DataTypes.ENUM("Tindakan", "Ruangan"),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    code: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
      },
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    grand_total: {
      type: DataTypes.DOUBLE,
      allowNull: true,
    },
    mode: {
      type: DataTypes.ENUM(["Single", "Multiple"]),
      allowNull: true,
    },
    is_mcu: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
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
    tableName: "tarif",
    indexes: [{ fields: ["name"] }],
    underscored: true,
    timestamps: false,
    hooks: {
      beforeCreate: (instance) => {
        instance.code = instance.code.toUpperCase();
      },
    },
  }
);

export default Tarif;
