import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface ICompanyAddress {
      id: number;
      uuid: string;
      company_id: number;
      address_type: 'head_office' | 'branch_office' | 'warehouse' | 'billing' | 'other';
      address_line1: string;
      address_line2?: string | null;
      landmark?: string | null;
      city: string;
      state: string;
      country: string;
      postal_code?: string | null;
      is_primary: boolean;
}

export interface CompanyAddressInstance extends Model<ICompanyAddress>,ICompanyAddress { }

export default (sequelize: Sequelize) => {
      const CompanyAddress = sequelize.define<CompanyAddressInstance>('CompanyAddress',
            {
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
                  address_type: {
                        type: DataTypes.ENUM(
                              'head_office',
                              'branch_office',
                              'warehouse',
                              'billing',
                              'other'
                        ),
                        defaultValue: 'head_office',
                  },
                  address_line1: {
                        type: DataTypes.STRING(255),
                        allowNull: false,
                  },
                  address_line2: {
                        type: DataTypes.STRING(255),
                        allowNull: true,
                  },
                  landmark: {
                        type: DataTypes.STRING(255),
                        allowNull: true,
                  },
                  city: {
                        type: DataTypes.STRING(100),
                        allowNull: false,
                  },
                  state: {
                        type: DataTypes.STRING(100),
                        allowNull: false,
                  },
                  country: {
                        type: DataTypes.STRING(100),
                        allowNull: false,
                        defaultValue: 'India',
                  },
                  postal_code: {
                        type: DataTypes.STRING(20),
                        allowNull: true,
                  },
                  is_primary: {
                        type: DataTypes.BOOLEAN,
                        defaultValue: false,
                  },
            },
            {
                  tableName: 'company_addresses',
                  timestamps: true,
            }
      );

      (CompanyAddress as any).associate = (models: any) => {
           CompanyAddress.hasMany(models.Users, {foreignKey: 'company_address_id',as: 'users',onDelete: 'CASCADE'});
      };

      return CompanyAddress;
};
