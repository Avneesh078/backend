import { Model, DataTypes, Sequelize } from 'sequelize';

export interface ICompany {
      id: number;
      uuid: string;
      name: string;
      legal_name?: string | null;
      registration_number?: string | null;
      gst_number?: string | null;
      pan_number?: string | null;
      tan_number?: string | null;
      cin_number?: string | null;
      email?: string | null;
      phone?: string | null;
      website?: string | null;
      company_type: 'private' | 'public' | 'government' | 'startup' | 'ngo';
      industry_type?: string | null;
      logo_url?: string | null;
      tagline?: string | null;
      status: 'active' | 'inactive' | 'suspended' | 'closed';
}

export interface CompanyInstance extends Model<ICompany>, ICompany { }

export default (sequelize: Sequelize) => {
      const Company = sequelize.define<CompanyInstance>('Company', {
            id: {
                  type: DataTypes.BIGINT.UNSIGNED,
                  autoIncrement: true,
                  primaryKey: true,
                  allowNull: false,
            },
            uuid: {
                  type: DataTypes.UUID,
                  defaultValue: DataTypes.UUIDV4,
                  allowNull: false,
                 
            },
            name: {
                  type: DataTypes.STRING(255),
                  allowNull: false,
            },
            legal_name: {
                  type: DataTypes.STRING(255),
                  allowNull: true,
            },
            registration_number: {
                  type: DataTypes.STRING(100),
                  allowNull: true,
            },
            gst_number: {
                  type: DataTypes.STRING(50),
                  allowNull: true,
            },
            pan_number: {
                  type: DataTypes.STRING(20),
                  allowNull: true,
            },
            tan_number: {
                  type: DataTypes.STRING(20),
                  allowNull: true,
            },
            cin_number: {
                  type: DataTypes.STRING(30),
                  allowNull: true,
            },
            email: {
                  type: DataTypes.STRING(150),
                  allowNull: true,
                  validate: { isEmail: true },
            },
            phone: {
                  type: DataTypes.STRING(20),
                  allowNull: true,
            },
            website: {
                  type: DataTypes.STRING(150),
                  allowNull: true,
            },
            company_type: {
                  type: DataTypes.ENUM('private', 'public', 'government', 'startup', 'ngo'),
                  allowNull: false,
                  defaultValue: 'private',
            },
            industry_type: {
                  type: DataTypes.STRING(100),
                  allowNull: true,
            },
            logo_url: {
                  type: DataTypes.STRING,
                  allowNull: true,
            },
            tagline: {
                  type: DataTypes.STRING,
                  allowNull: true,
            },
            status: {
                  type: DataTypes.ENUM('active', 'inactive', 'suspended', 'closed'),
                  allowNull: false,
                  defaultValue: 'active',
            },
      },
            {
                  tableName: 'company',
                  timestamps: true,
            }
      );
         (Company as any).associate = (models: any) => {
            Company.hasMany(models.CompanyAddress, { foreignKey: 'company_id', as: 'address', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
            Company.hasMany(models.Users, { foreignKey: 'company_id', as: 'users', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
         }
      return Company;
};
