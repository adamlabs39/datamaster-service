import { DataTypes } from "sequelize";
import db from "../configurations/database.js";
import { uuidv7 } from "uuidv7";

const User = db.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      primaryKey: true,
      autoIncrement: true,
    },
    uuid: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      defaultValue: () => uuidv7(),
    },
    roleUuid: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: false,
    },
    // practitioner_uuid: {
    //   type: DataTypes.UUID,
    //   allowNull: false,
    //   unique: false,
    // },
    // name: {
    //   type: DataTypes.STRING(255),
    //   allowNull: false,
    //   unique: false,
    // },
    phone: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
      unique: true,
    },
    username: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: false,
    },
    token: {
      type: DataTypes.STRING(1000),
      allowNull: true,
    },
    iventoryMedis: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      unique: false,
    },
    iventoryNonMedis: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      unique: false,
    },
    status: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.BIGINT,
      allowNull: false,
      unique: false,
    },
    updatedAt: {
      type: DataTypes.BIGINT,
      allowNull: true,
      unique: false,
    },
    deletedAt: {
      type: DataTypes.BIGINT,
      allowNull: true,
      unique: false,
    },
  },
  {
    tableName: "users",
    timestamps: false,
    underscored: true,
  }
);

export default User;
