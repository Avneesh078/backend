// models/UserRole.ts
import { Model, DataTypes, Sequelize } from 'sequelize';

export interface UserRoleAttributes {
  id?: number;
  role: 'tester' | 'software_developer' | 'team_leader' | 'hr' | 'director';
}

export interface UserRoleInstance extends Model<UserRoleAttributes>, UserRoleAttributes {}

export default (sequelize: Sequelize) => {
  const UserRole = sequelize.define<UserRoleInstance>("UserRole", {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },
    role: {
      type: DataTypes.ENUM("tester", "software_developer", "team_leader", "hr","director"),
      allowNull: false,
    },
  }, {
    tableName: "users_role", 
    timestamps: false,
  });

  return UserRole;
};
