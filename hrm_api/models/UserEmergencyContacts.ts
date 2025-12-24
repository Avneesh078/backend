import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface IUserEmergencyContact {
  id: number;
  uuid: string;
  user_id: number;
  contact_name: string;
  relation?: string | null;
  phone_number: string;
  email?: string | null;
  address?: string | null;
}



export interface UserEmergencyContactInstance extends Model<IUserEmergencyContact>, IUserEmergencyContact {}

export default (sequelize: Sequelize) => {
  const UserEmergencyContacts = sequelize.define<UserEmergencyContactInstance>(
    'UserEmergencyContacts',
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,

      },
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,

      },
      user_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      contact_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      relation: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      phone_number: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(150),
        allowNull: true,
        validate: { isEmail: true },
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'user_emergency_contacts',
      timestamps: true,
    }
  );

  (UserEmergencyContacts as any).associate = (models: any) => {
    UserEmergencyContacts.belongsTo(models.Users, {foreignKey: 'user_id',onDelete: 'CASCADE' });
  };

  return UserEmergencyContacts;
};
