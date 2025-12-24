import { Model, DataTypes, Sequelize, Optional } from 'sequelize';
import { UserInstance } from './Users';

export interface IUserAddress {
      id: number;
      uuid: string;
      user_id: number;
      type: 'permanent' | 'contact';
      house_no?: string | null;
      street?: string | null;
      city?: string | null;
      district?: string | null;
      state?: string | null;
      country?: string | null;
      pin_code?: string | null;
}

// Fields that can be optional when creating a record
export type UserAddressCreationAttributes = Optional<
      IUserAddress,
      'id' | 'uuid' | 'house_no' | 'street' | 'city' | 'district' | 'state' | 'country' | 'pin_code'
>;

export interface UserAddressInstance
      extends Model<IUserAddress, UserAddressCreationAttributes>,
      IUserAddress { }

export default (sequelize: Sequelize) => {
      const UserAddress = sequelize.define<UserAddressInstance>('UserAddress',{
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
                  type: {
                        type: DataTypes.ENUM('permanent', 'contact'),
                        allowNull: false,
                  },
                  house_no: {
                        type: DataTypes.STRING(100),
                        allowNull: true,
                  },
                  street: {
                        type: DataTypes.STRING(150),
                        allowNull: true,
                  },
                  city: {
                        type: DataTypes.STRING(100),
                        allowNull: true,
                  },
                  district: {
                        type: DataTypes.STRING(100),
                        allowNull: true,
                  },
                  state: {
                        type: DataTypes.STRING(100),
                        allowNull: true,
                  },
                  country: {
                        type: DataTypes.STRING(100),
                        allowNull: true,
                  },
                  pin_code: {
                        type: DataTypes.STRING(10),
                        allowNull: true,
                  },
            },
            {
                  tableName: 'user_address',
                  timestamps: true,
            }
      );

      (UserAddress as any).associate = (models: any) => {
            UserAddress.belongsTo(models.Users, { foreignKey: 'user_id', as: 'Users', onDelete: 'CASCADE', });
      };

      return UserAddress;
};
