// models/Attachment.ts
import { Model, DataTypes, Sequelize } from 'sequelize';

export interface IFamily {
  id?: number;
  uuid?: string;
  user_id:string;
  father_name?: string;
  mother_name?: string;
  spouse_name?: string;
}

export interface FamilyInstance extends Model<IFamily>, IFamily {}

export default (sequelize: Sequelize) => {
      const Family = sequelize.define<FamilyInstance>('Family', {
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
            user_id:{
                  type: DataTypes.BIGINT.UNSIGNED,
                  allowNull: false
            },
            father_name: {
                  type: DataTypes.STRING,
                  allowNull: true
            },
            mother_name: {
                  type: DataTypes.STRING,
                  allowNull: true
            },
            spouse_name: {
                  type: DataTypes.STRING,
                  allowNull: true
            },

      }, {
            timestamps: true,
            tableName: 'family'
      });

      //   ✅ Association
      (Family as any).associate = (models: any) => {
            Family.hasMany(models.FamilyMember, {
                  foreignKey: 'family_id', as: 'member', onDelete: 'CASCADE', onUpdate: 'CASCADE',
            });
            Family.belongsTo(models.Users, {
                  foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE', onUpdate: 'CASCADE',
            });
      };

      return Family;
};
