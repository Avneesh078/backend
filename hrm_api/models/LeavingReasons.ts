// models/Config.ts
import { Model, DataTypes, Sequelize } from 'sequelize';

export interface Leaving_ReasonsAttributes {
  id?: number;
  leaving_reason: 'absconding' | 'personal_issues' | 'career_growth' | 'medical_reasons';
}

export interface ConfigInstance extends Model<Leaving_ReasonsAttributes>, Leaving_ReasonsAttributes {}

export default (sequelize: Sequelize) => {
  const LeavingReasons = sequelize.define<ConfigInstance>("LeavingReasons", {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },
    leaving_reason: {
      type: DataTypes.ENUM("absconding", "personal_issues", "career_growth", "medical_reasons"),
      allowNull: false,
    },
  }, {
    tableName: "leaving_reasons",
    timestamps: false,
  });

  return LeavingReasons;
};
