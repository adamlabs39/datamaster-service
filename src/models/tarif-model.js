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
    // tindakan_uuid: {
    //   type: DataTypes.UUID,
    //   allowNull: false,
    // },
    jenis_tarif: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(255),
      unique: true,
      allowNull: false,
    },
    // organization_uuid: {
    //   type: DataTypes.UUID,
    //   allowNull: false,
    // },
    // penjamin_uuid: {
    //   type: DataTypes.UUID,
    //   allowNull: false,
    // },
    // komponen_tarif: {
    //   type: DataTypes.STRING(255),
    //   allowNull: false,
    // },
    // tarif_komponen: {
    //   type: DataTypes.DOUBLE,
    //   allowNull: false,
    // },
    grand_total: {
      type: DataTypes.DOUBLE,
      allowNull: false,
    },
    mode: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    // ruangan_uuid: {
    //   type: DataTypes.UUID,
    //   allowNull: false,
    // },
    // harga_bed: {
    //   type: DataTypes.DOUBLE,
    //   allowNull: false,
    // },
    unit_pelayanan: {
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
    tableName: "tarif",
    indexes: [{ fields: ["name"] }],
    underscored: true,
  }
);

export default Tarif;
