// models/FamilyMember.ts
import { Model, DataTypes, Sequelize } from 'sequelize';

export interface FamilyMember {
  id?: number;
  uuid?: string;
  family_id?: number;     // Foreign Key
  type: 'brother' | 'sister'|'';
  name: string;
}

export interface FamilyMemberInstance
  extends Model<FamilyMember>,
    FamilyMember {}

export default (sequelize: Sequelize) => {
  const FamilyMember = sequelize.define<FamilyMemberInstance>(
    'FamilyMember',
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

      family_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      type: {
        type: DataTypes.ENUM('brother', 'sister'),
        allowNull: false,
      },

      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      timestamps: true,
      tableName: 'family_members',
    }
      );
      //   ✅ Association
      (FamilyMember as any).associate = (models: any) => {
            FamilyMember.belongsTo(models.Family, {
                  foreignKey: 'family_id', as: 'family', onDelete: 'CASCADE', onUpdate: 'CASCADE',
            });
      };

  return FamilyMember;
};
