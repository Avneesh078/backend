import { Model, DataTypes, Sequelize, Optional } from 'sequelize';
import bcrypt from 'bcryptjs';

export interface IUser {
      id: number;
      uuid: string;
      company_id: number;
      company_address_id?: number ;
      first_name: string;
      last_name: string;
      email: string;
      secondary_email?: string | null;
      password: string;
      mobile: string;
      gender?: '';
      marital_status?: 'unmarried' | 'married' | 'engaged' | 'other' | null;
      date_of_marriage?: Date | string;
      date_of_joining: Date | string;
      date_of_leaving?: Date | string;
      leaving_reason?: 'absconding' | 'personal_issues' | 'career_growth' | 'medical_reasons' | 'other' | null;
      user_role: '';
      image_url?: string | null;
      status: 'active' | 'inactive' | 'resigned' | 'terminated';
      current_designation_id:string,
      employee_code:'',
      leaving_reason_text:''
      current_salary_id:string;
}



export interface UserInstance extends Model<IUser>, IUser { }

export default (sequelize: Sequelize) => {
      const Users = sequelize.define<UserInstance>('Users',{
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
                  company_id: {
                        type: DataTypes.BIGINT.UNSIGNED,
                        allowNull: false,
                  },
                  current_salary_id:{
                        type: DataTypes.BIGINT.UNSIGNED,
                        allowNull: true, 
                  },
                  first_name: {
                        type: DataTypes.STRING(100),
                        allowNull: false,
                  },
                  last_name: {
                        type: DataTypes.STRING(100),
                        allowNull: false,
                  },
                  email: {
                        type: DataTypes.STRING(150),
                        allowNull: false,
                        validate: { isEmail: true },
                  },
                  secondary_email: {
                        type: DataTypes.STRING(150),
                        allowNull: true,
                  },
                  password: {
                        type: DataTypes.STRING(255),
                        allowNull: false,
                  },
                  mobile: {
                        type: DataTypes.STRING(20),
                        allowNull: false,
                  },
                  gender: {
                        type: DataTypes.STRING, //   ENUM('male', 'female', 'other'),
                        allowNull: true,
                  },
                  marital_status: {
                        type: DataTypes.ENUM('unmarried', 'married', 'engaged', 'other'),
                        allowNull: true,
                  },
                  date_of_marriage: {
                        type: DataTypes.DATEONLY,
                        allowNull: true,
                  },
                  date_of_joining: {
                        type: DataTypes.DATEONLY,
                        allowNull: false,
                  },
                  date_of_leaving: {
                        type: DataTypes.DATEONLY,
                        allowNull: true,
                  },
                  leaving_reason: {
                        type: DataTypes.ENUM(
                              'absconding',
                              'personal_issues',
                              'career_growth',
                              'medical_reasons',
                              'other'
                        ),
                        allowNull: true,
                  },
                  leaving_reason_text:{
                        type: DataTypes.STRING, 
                        allowNull: true,
                  },
                  user_role: {
                        type: DataTypes.STRING, //ENUM('admin', 'employee', 'manager', 'director', 'hr'),
                        allowNull: false,
                        defaultValue: 'employee',
                  },
                  current_designation_id: {
                        type: DataTypes.BIGINT.UNSIGNED,
                        allowNull: false,
                  },
                  company_address_id: {
                        type: DataTypes.NUMBER(),
                        allowNull: true,
                  },
                  image_url: {
                        type: DataTypes.STRING(255),
                        allowNull: true,
                  },
                  employee_code: {
                        type: DataTypes.STRING(55),
                        allowNull: true,
                  },
                  status: {
                        type: DataTypes.ENUM('active', 'inactive', 'resigned', 'terminated'),
                        allowNull: false,
                        defaultValue: 'active',
                  },
            },
            {
                  tableName: 'users',
                  timestamps: true,
                  hooks: {
                        beforeSave: async (users: UserInstance) => {
                              if (users.changed('password') && users.password) {
                                    const salt = await bcrypt.genSalt(10);
                                    users.password = await bcrypt.hash(users.password, salt);
                              }
                        },
                  },
            }
      );

      (Users as any).prototype.matchPassword = async function (
            enteredPassword: string
      ): Promise<boolean> {
            if (!this.password) return false;
            return bcrypt.compare(enteredPassword, this.password);
      };

      (Users as any).associate = (models: any) => {
            Users.belongsTo(models.Company, { foreignKey: 'company_id', as: 'company', onDelete: 'CASCADE'});
            Users.belongsTo(models.CompanyAddress, { foreignKey: 'company_address_id',as: 'company_address',});
            Users.hasMany(models.UserEmergencyContacts, { foreignKey: 'user_id',as: 'emergency_contacts', onDelete: 'CASCADE'});
            Users.hasMany(models.UserAddress, { foreignKey: 'user_id',as: 'address', onDelete: 'CASCADE'});
            Users.hasMany(models.Documents, { foreignKey: 'user_id',as: 'documents', onDelete: 'CASCADE'});
            Users.hasMany(models.UserBankDetails, { foreignKey: 'user_id',as: 'bank_details', onDelete: 'CASCADE'});
            Users.hasMany(models.UserEducationDetails, { foreignKey: 'user_id',as: 'education', onDelete: 'CASCADE'});
            Users.hasMany(models.UserExperienceDetails, { foreignKey: 'user_id',as: 'work_experience', onDelete: 'CASCADE'});
            Users.hasMany(models.UserDesignation, { foreignKey: 'user_id',as: 'designation', onDelete: 'CASCADE'});
            Users.hasMany(models.Family, { foreignKey: 'user_id',as: 'family', onDelete: 'CASCADE'});
            Users.hasMany(models.Salary, { foreignKey: 'user_id',as: 'salary', onDelete: 'CASCADE'});
            Users.hasMany(models.UserLoans, { foreignKey: 'user_id',as: 'loan', onDelete: 'CASCADE'});
            Users.hasMany(models.SalarySlip, { foreignKey: 'user_id',as: 'slip', onDelete: 'CASCADE'});
      };

      return Users; 
};
