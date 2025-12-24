import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface IPaidSalary {
  id: number;
  uuid: string;
  salary_id: number;
  payment_date?: Date | string;
  payment_mode?: "bank_transfer" | "cash" | "cheque" | "upi";
  transaction_reference?: string | null;
  status?: "paid" | "unpaid" | "pending";
  createdAt?: Date;
  updatedAt?: Date;
}

export type IPaidSalaryCreation = Optional<
  IPaidSalary,
  | "id"
  | "uuid"
  | "payment_date"
  | "payment_mode"
  | "transaction_reference"
  | "status"
  | "createdAt"
  | "updatedAt"
>;

export class PaidSalary
  extends Model<IPaidSalary, IPaidSalaryCreation>
  implements IPaidSalary
{
  public id!: number;
  public uuid!: string;
  public salary_id!: number;
  public payment_date!: Date | string;
  public payment_mode!: "bank_transfer" | "cash" | "cheque" | "upi";
  public transaction_reference!: string | null;
  public status!: "paid" | "unpaid" | "pending";
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export default (sequelize: Sequelize) => {
  PaidSalary.init(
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
      salary_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      payment_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      payment_mode: {
        type: DataTypes.ENUM("bank_transfer", "cash", "cheque", "upi"),
        defaultValue: "bank_transfer",
      },
      transaction_reference: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM("paid", "unpaid", "pending"),
        defaultValue: "unpaid",
      },
    },
    {
      sequelize,
      tableName: "paid_salary",
      modelName: "PaidSalary",
      timestamps: true,
    }
  );

  (PaidSalary as any).associate = (models: any) => {
    PaidSalary.belongsTo(models.Salary, {
      foreignKey: "salary_id",
      as: "salary",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
  };

  return PaidSalary;
};
