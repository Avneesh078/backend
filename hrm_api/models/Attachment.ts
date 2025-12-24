// models/Attachment.ts
import { Model, DataTypes, Sequelize } from 'sequelize';

export interface AttachmentAttributes {
  id?: number;
  uuid?: string;
  type?: string;
  image_url?: string;
  file_name?: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AttachmentInstance extends Model<AttachmentAttributes>, AttachmentAttributes {}

export default (sequelize: Sequelize) => {
      const Attachment = sequelize.define<AttachmentInstance>('Attachment', {
            id: {
                  type: DataTypes.BIGINT.UNSIGNED,
                  autoIncrement: true,
                  primaryKey: true,
                  allowNull: false
            },
            uuid: {
                  type: DataTypes.STRING(36),
                  defaultValue: DataTypes.UUIDV4,
                  allowNull: false,
            },
            type: {
                  type: DataTypes.STRING,
                  allowNull: true
            },
            image_url: {
                  type: DataTypes.STRING,
                  allowNull: true
            },
            file_name: {
                  type: DataTypes.STRING,
                  allowNull: true
            },
            description: {
                  type: DataTypes.STRING,
                  allowNull: true
            },
      }, {
            timestamps: true,
            tableName: 'hr_attachment'
      });
            (Attachment as any).associate = (models: any) => {
             Attachment.belongsTo(models.Users, {foreignKey: 'user_id',as: 'users',onDelete: 'CASCADE'});
      };

      return Attachment;
};
