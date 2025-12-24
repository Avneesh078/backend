import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface IUserLoan {
  id: number;
  uuid: string;
  user_id: number;
  loan_amount: number;
  interest_rate?: number;
  loan_issue_date?: Date | string;
  loan_apply_date?: Date | string;
  loan_duration_months: number;
  loan_pay_mode?: "emi" | "full_payment";
  approver_id?: number | null;
  receiver_id?: number | null;
  total_emi?: number;
  remaining_amount?: number;
  status?: "approved" | "pending" | "rejected" | "completed";
  createdAt?: Date;
  updatedAt?: Date;
}

export class UserLoan
  extends Model<IUserLoan>
  implements IUserLoan
{
  public id!: number;
  public uuid!: string;
  public user_id!: number;
  public loan_amount!: number;
  public interest_rate!: number;
  public loan_issue_date!: Date | string;
  public loan_apply_date!: Date | string;
  public loan_duration_months!: number;
  public loan_pay_mode!: "emi" | "full_payment";
  public approver_id!: number | null;
  public receiver_id!: number | null;
  public total_emi!: number;
  public remaining_amount!: number;
  public status!: "approved" | "pending" | "rejected" | "completed";

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export default (sequelize: Sequelize) => {
  UserLoan.init(
    {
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
      loan_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      interest_rate: {
        type: DataTypes.DECIMAL(5, 2),
        defaultValue: 0.0,
      },
      loan_issue_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      loan_apply_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      loan_duration_months: {
        type: DataTypes.SMALLINT.UNSIGNED,
        allowNull: false,
      },
      loan_pay_mode: {
        type: DataTypes.ENUM("emi", "full_payment"),
        defaultValue: "emi",
      },
      approver_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
      total_emi: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.0,
      },
      remaining_amount: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.0,
      },
      status: {
        type: DataTypes.ENUM("approved", "pending", "rejected", "completed","on_process"),
        defaultValue: "on_process",
      },
    },
    {
      sequelize,
      tableName: "user_loans",
      modelName: "UserLoan",
      timestamps: true,
    }
  );

  // Associations
  (UserLoan as any).associate = (models: any) => {
    UserLoan.belongsTo(models.Users, {
      foreignKey: "user_id",
      as: "user",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });

    UserLoan.belongsTo(models.Users, {
      foreignKey: "approver_id",
      as: "approver",
      onDelete: "SET NULL",
      onUpdate: "CASCADE",
    });
  };

  return UserLoan;
};
