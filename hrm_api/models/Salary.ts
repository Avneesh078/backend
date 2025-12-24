import { DataTypes, Model, Optional, Sequelize } from 'sequelize';

interface SalaryAttributes {
      id: number;
      uuid: string;
      user_id: number;
      // company_id: number;
      salary_month: Date | string;
      no_of_days: number;
      gratuity?: number;
      employer_pf?: number;
      basic_pay: number;
      house_rent_allowance?: number;
      special_allowance?: number;
      arrears?: number;
      bonus?: number;
      loans?: number;
      self_pf?: number;
      tax_deduction_at_source?: number;
      net_pay: number;
      loan_recovery:number;
      // status?: 'generated' | 'approved' | 'paid';
      createdAt?: Date;
      updatedAt?: Date;
}


export interface SalaryInstance extends Model<SalaryAttributes>, SalaryAttributes { }

export default (sequelize: Sequelize) => {
      const Salary = sequelize.define<SalaryInstance>('Salary', {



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
            // company_id: {
            //       type: DataTypes.BIGINT.UNSIGNED,
            //       allowNull: false,
            // },
            salary_month: {
                  type: DataTypes.DATEONLY,
                  allowNull: false,
            },
            no_of_days: {
                  type: DataTypes.TINYINT.UNSIGNED,
                  allowNull: false,
            },
            gratuity: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.0 },
            employer_pf: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.0 },
            basic_pay: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
            house_rent_allowance: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.0 },
            special_allowance: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.0 },
            arrears: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.0 },
            bonus: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.0 },
            self_pf: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.0 },
            loan_recovery: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.0 },
            tax_deduction_at_source: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.0 },
            net_pay: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
            // status: {
            //       type: DataTypes.ENUM('generated', 'approved', 'paid'),
            //       defaultValue: 'generated',
            // },
      },
            {
                  tableName: 'salary',
                  timestamps: true,
            }

            
      );
            //   ✅ Association
      (Salary as any).associate = (models: any) => {
            Salary.hasMany(models.Users, {
                  foreignKey: 'current_salary_id', as: 'users', onDelete: 'CASCADE', onUpdate: 'CASCADE',
            });
      };

      return Salary;
}
