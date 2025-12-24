// models/SalarySlip.ts
import { Model, DataTypes, Sequelize } from 'sequelize';

export interface SalarySlipAttributes {
  id?: number;
  user_id: number;
  month: string;
  salary_slip_url: string;
  slip_name: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SalarySlipInstance extends Model<SalarySlipAttributes>, SalarySlipAttributes {}

export default (sequelize: Sequelize) => {
      const SalarySlip = sequelize.define<SalarySlipInstance>(
            "SalarySlip",
            {
                  id: {
                        type: DataTypes.BIGINT.UNSIGNED,
                        autoIncrement: true,
                        primaryKey: true,
                  },
                  user_id: {
                        type: DataTypes.BIGINT.UNSIGNED,
                        allowNull: false,
                  },
                  month: {
                        type: DataTypes.DATEONLY,
                        allowNull: false,
                  },
                  salary_slip_url: {
                        type: DataTypes.STRING(255),
                        allowNull: false,
                  },
                  slip_name: {
                        type: DataTypes.STRING(128),
                        allowNull: false,
                  },
            },
            {
                  tableName: "salary_slip", 
                  timestamps: true,
            }
      );

      (SalarySlip as any).associate = (models: any) => {
            SalarySlip.belongsTo(models.Users, { foreignKey: "user_id", onDelete: 'CASCADE' });
      };

      return SalarySlip;
};
