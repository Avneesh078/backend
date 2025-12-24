import {
  DataTypes,
  Model,
  Optional,
  Sequelize,
} from "sequelize";

export interface IUserBankDetail {
  id: number;
  uuid: string;
  user_id: number;
  bank_name: string;
  branch_name?: string | null;
  account_number: string;
  ifsc_code: string;
  is_primary?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export type IUserBankDetailCreation = Optional<
  IUserBankDetail,
  | "id"
  | "uuid"
  | "branch_name"
  | "is_primary"
  | "createdAt"
  | "updatedAt"
>;

export interface IUserBankDetailInstance
  extends Model<IUserBankDetail, IUserBankDetailCreation>,
    IUserBankDetail {}

export default (sequelize: Sequelize) => {
  const UserBankDetail = sequelize.define<IUserBankDetailInstance>(
    "UserBankDetail",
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
      bank_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      branch_name: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      account_number: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      ifsc_code: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
      is_primary: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      tableName: "user_bank_details",
      timestamps: true,
    }
  );

  // ✅ Define association properly
  (UserBankDetail as any).associate = (models: any) => {
    UserBankDetail.belongsTo(models.Users, {
      foreignKey: "user_id",
      as: "user",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
  };

  return UserBankDetail;
};
