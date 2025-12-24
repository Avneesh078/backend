import { DataTypes, Model, Optional, Sequelize } from 'sequelize';

interface SalaryComponentAttributes {
      id: number;
      uuid: string;
      user_id: number;
      company_id: number;
      basic_salary: number;
      hra?: number;
      special_allowances?: number;
      gratuity?: number;
      employer_pf_actual?: number;
      effective_from: Date | string;
      effective_to?: Date | string;
      status?: 'active' | 'inactive';
      createdAt?: Date;
      updatedAt?: Date;
}

export interface AttachmentInstance extends Model<SalaryComponentAttributes>, SalaryComponentAttributes { }

export default (sequelize: Sequelize) => {
      const SalaryComponent = sequelize.define<AttachmentInstance>('SalaryComponent', {
            id: {
                  type: DataTypes.BIGINT.UNSIGNED,
                  autoIncrement: true,
                  primaryKey: true,
            },
            uuid: {
                  type: DataTypes.CHAR(36),
                  allowNull: false,
                  defaultValue: DataTypes.UUIDV4,

            },
            user_id: {
                  type: DataTypes.BIGINT.UNSIGNED,
                  allowNull: false,
            },
            company_id: {
                  type: DataTypes.BIGINT.UNSIGNED,
                  allowNull: false,
            },
            basic_salary: {
                  type: DataTypes.DECIMAL(10, 2),
                  allowNull: false,
            },
            hra: {
                  type: DataTypes.DECIMAL(10, 2),
                  defaultValue: 0.0,
            },
            special_allowances: {
                  type: DataTypes.DECIMAL(10, 2),
                  defaultValue: 0.0,
            },
            gratuity: {
                  type: DataTypes.DECIMAL(10, 2),
                  defaultValue: 0.0,
            },
            employer_pf_actual: {
                  type: DataTypes.DECIMAL(10, 2),
                  defaultValue: 0.0,
            },
            effective_from: {
                  type: DataTypes.DATEONLY,
                  allowNull: false,
            },
            effective_to: {
                  type: DataTypes.DATEONLY,
                  allowNull: true,
            },
            status: {
                  type: DataTypes.ENUM('active', 'inactive'),
                  defaultValue: 'active',
            },
      },
            {
                  tableName: 'salary_components',
                  timestamps: true,
            }
      );
      return SalaryComponent;
}
