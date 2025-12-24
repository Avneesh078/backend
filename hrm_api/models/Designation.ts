// models/Designation.ts
import { Model, DataTypes, Sequelize } from 'sequelize';

export interface DesignationAttributes {
  id?: number;
  designation: 'software_developer' | 'team_leader' | 'hr' | 'tester';
}

export interface DesignationInstance extends Model<DesignationAttributes>, DesignationAttributes {}

export default (sequelize: Sequelize) => {
  const Designation = sequelize.define<DesignationInstance>("Designation", {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
    },
    designation: {
      type: DataTypes.ENUM("software_developer", "team_leader", "hr", "tester",),
      allowNull: false,
    },
  }, {
    tableName: "designation",
    timestamps: false,
  });

  return Designation;
};
