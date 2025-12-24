import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface IUserLeave {
  id: number;
  uuid: string;
  user_id: number;
  company_id: number;
  leave_type?: "paid" | "unpaid";
  reason?: string | null;
  start_date: Date | string;
  end_date: Date | string;
  number_of_days: number;
  approved_by?: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type IUserLeaveCreation = Optional<
  IUserLeave,
  | "id"
  | "uuid"
  | "leave_type"
  | "reason"
  | "approved_by"
  | "createdAt"
  | "updatedAt"
>;

export class UserLeave
  extends Model<IUserLeave, IUserLeaveCreation>
  implements IUserLeave
{
  public id!: number;
  public uuid!: string;
  public user_id!: number;
  public company_id!: number;
  public leave_type!: "paid" | "unpaid";
  public reason!: string | null;
  public start_date!: Date | string;
  public end_date!: Date | string;
  public number_of_days!: number;
  public approved_by!: number | null;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export default (sequelize: Sequelize) => {
  UserLeave.init(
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
      company_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      leave_type: {
        type: DataTypes.ENUM("paid", "unpaid"),
        defaultValue: "unpaid",
      },
      reason: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      end_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      number_of_days: {
        type: DataTypes.SMALLINT.UNSIGNED,
        allowNull: false,
      },
      approved_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
    },
    {
      sequelize,
      tableName: "user_leaves",
      modelName: "UserLeave",
      timestamps: true,
    }
  );

  // Associations
  (UserLeave as any).associate = (models: any) => {
    UserLeave.belongsTo(models.Users, {
      foreignKey: "user_id",
      as: "user",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });

    UserLeave.belongsTo(models.Company, {
      foreignKey: "company_id",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });

    UserLeave.belongsTo(models.Users, {
      foreignKey: "approved_by",
      onDelete: "SET NULL",
      onUpdate: "CASCADE",
    });
  };

  return UserLeave;
};
