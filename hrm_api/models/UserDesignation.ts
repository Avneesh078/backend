// models/Attachment.ts
import { Model, DataTypes, Sequelize } from 'sequelize';

export interface UserDesignation {
  id?: number;
  uuid?: string;
  user_id?: string;
  designation_id?: string;
  is_current?: boolean;
  effective_date?: Date | string;
}

export interface UserDesignationInstance extends Model<UserDesignation>, UserDesignation {}

export default (sequelize: Sequelize) => {
      const UserDesignation = sequelize.define<UserDesignationInstance>('UserDesignation', {
            id: {
                  type: DataTypes.BIGINT.UNSIGNED,
                  autoIncrement: true,
                  primaryKey: true,
                  allowNull: false
            },
            uuid: {
                  type: DataTypes.STRING(36),
                  defaultValue: DataTypes.UUIDV4,
                  allowNull: false,
            },
            user_id: {
                  type: DataTypes.BIGINT.UNSIGNED,
                  allowNull: false
            },
            designation_id: {
                        type: DataTypes.BIGINT.UNSIGNED,
                        allowNull: false,
            },
            effective_date: {
                  type: DataTypes.DATE,
                  allowNull: true
            },

      }, {
            timestamps: true,
            tableName: 'user_designation'
      });
      //   ✅ Association
      (UserDesignation as any).associate = (models: any) => {
            UserDesignation.belongsTo(models.Users, {
                  foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE', onUpdate: 'CASCADE',
            });
            UserDesignation.belongsTo(models.Designation, {
                  foreignKey: 'designation_id', as: 'designation', onDelete: 'CASCADE', onUpdate: 'CASCADE',
            });
      };

      return UserDesignation;
};
