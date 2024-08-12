// import { DataTypes } from "sequelize";
// import db from "../config/database.js";

// const Role = db.define(
//   "Role",
//   {
//     id: {
//       type: DataTypes.INTEGER,
//       autoIncrement: true,
//       unique: true,
//       allowNull: false,
//     },
//     uuid: {
//       type: DataTypes.UUID,
//       defaultValue: DataTypes.UUIDV4,
//       unique: true,
//       primaryKey: true,
//       allowNull: false,
//     },
//     faskes_uuid: {
//       type: DataTypes.UUID,
//       allowNull: false,
//       references: {
//         model: "faskes",
//         key: "uuid",
//       },
//     },
//     code: {
//       type: DataTypes.STRING(255),
//       allowNull: false,
//     },
//     name: {
//       type: DataTypes.STRING(255),
//       allowNull: false,
//     },
//     permission_uuid: {
//       type: DataTypes.STRING(255),
//       allowNull: false,
//       references: {
//         model: "PERMISION",
//         key: "uuid",
//       },
//     },
//     status: {
//       type: DataTypes.BOOLEAN,
//       allowNull: false,
//     },
//     createdAt: {
//       type: DataTypes.DATE,
//       defaultValue: DataTypes.NOW,
//     },
//     updatedAt: {
//       type: DataTypes.DATE,
//       defaultValue: DataTypes.NOW,
//     },
//     isDeleted: {
//       type: DataTypes.BOOLEAN,
//       defaultValue: false,
//     },
//   },
//   {
//     tableName: "role",
//     timestamps: true,
//     paranoid: true,
//   }
// );

// export default Role;
