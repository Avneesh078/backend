import {
      DataTypes,
      Model,
      Optional,
      Sequelize,
} from "sequelize";

export interface IUserExperienceDetail {
      id: number;
      uuid: string;
      user_id: number;
      company_name: string;
      job_title: string;
      employment_type?: "Full-Time" | "Part-Time" | "Internship" | "Contract" | "Freelance";
      location?: string;
      start_date: Date | string;
      end_date?: Date | string;
      currently_working?: boolean;
      responsibilities?: string;
      technologies_used?: string;
      reference_contact?: string;
      certificate_url?: string;
}

export type IUserExperienceDetailCreation = Optional<
      IUserExperienceDetail,
      | "id"
      | "uuid"
      | "end_date"
      | "currently_working"
      | "responsibilities"
      | "technologies_used"
      | "reference_contact"
      | "certificate_url"
>;

export interface IUserExperienceDetailInstance
      extends Model<IUserExperienceDetail, IUserExperienceDetailCreation>,
      IUserExperienceDetail { }

export default (sequelize: Sequelize) => {
      const UserExperienceDetails = sequelize.define<IUserExperienceDetailInstance>(
            "UserExperienceDetails",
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
                  company_name: {
                        type: DataTypes.STRING(255),
                        allowNull: false,
                  },
                  job_title: {
                        type: DataTypes.STRING(255),
                        allowNull: false,
                  },
                  employment_type: {
                        type: DataTypes.ENUM(
                              "Full-Time",
                              "Part-Time",
                              "Internship",
                              "Contract",
                              "Freelance"
                        ),
                        defaultValue: "Full-Time",
                  },
                  location: {
                        type: DataTypes.STRING(255),
                        allowNull: true,
                  },
                  start_date: {
                       type: DataTypes.DATEONLY,
                        allowNull: false,
                  },
                  end_date: {
                       type: DataTypes.DATEONLY,
                        allowNull: true,
                  },
                  currently_working: {
                        type: DataTypes.BOOLEAN,
                        defaultValue: false,
                  },
                  responsibilities: {
                        type: DataTypes.TEXT,
                        allowNull: true,
                  },
                  technologies_used: {
                        type: DataTypes.STRING(500),
                        allowNull: true,
                  },
                  reference_contact: {
                        type: DataTypes.STRING(255),
                        allowNull: true,
                  },
                  certificate_url: {
                        type: DataTypes.STRING(500),
                        allowNull: true,
                  },
            },
            {
                  tableName: "user_experience_details",
                  timestamps: true,
            }
      );

      // Define association properly
      (UserExperienceDetails as any).associate = (models: any) => {
            UserExperienceDetails.belongsTo(models.Users, {
                  foreignKey: "user_id",
                  onDelete: "CASCADE",
                  onUpdate: "CASCADE",
            });
      };

      return UserExperienceDetails;
};
