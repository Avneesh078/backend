import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface IUserEducationDetail {
  id: number;
  uuid: string;
  user_id: number;
  institution_name: string;
  courses_type: string;
  start_year?: Date | null;
  end_year?: Date | null;
  percentage?: string | null;
  max_education?: string | null;
  education_type: 'Full-Time' | 'Part-Time' | 'Distance' | 'Online';
  document_type: 'college' | 'school' | 'other';
  document_url?: string | null;
}

export interface UserEducationDetailInstance
  extends Model<IUserEducationDetail>,
    IUserEducationDetail {}

export default (sequelize: Sequelize) => {
  const UserEducationDetail = sequelize.define<UserEducationDetailInstance>(
    'UserEducationDetail',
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
      institution_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      courses_type: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      start_year: {
        type: DataTypes.DATEONLY,
        allowNull: false,

      },
      end_year: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      percentage: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      max_education: {
       type: DataTypes.STRING(500),

        allowNull: false,
        defaultValue: 'Full-Time',
      },
      education_type: {
        type: DataTypes.ENUM('Full-Time', 'Part-Time', 'Distance', 'Online'),
        allowNull: false,
        defaultValue: 'Full-Time',
      },
      document_type: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      document_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
    },
    {
      tableName: 'user_education_details',
      timestamps: true,
    }
  );

//   ✅ Association
 ( UserEducationDetail as any).associate = (models: any) => {
    UserEducationDetail.belongsTo(models.Users, {foreignKey: 'user_id',as: 'user',onDelete: 'CASCADE',onUpdate: 'CASCADE',
    });
  };

  return UserEducationDetail;
};
