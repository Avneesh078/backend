import {
  DataTypes,
  Model,
  Optional,
  Sequelize,
} from "sequelize";

export interface IDocument {
  id?: number;
  uuid?: string;
  user_id?: number | null;
  company_id?: number | null;
  document_type?:
    | "aadhaar"
    | "pan"
    | "driving_license"
    | "passport"
    | "voter_id"
    | "passbook"
    | "gst_certificate"
    | "company_registration"
    | "others";
  document_number?: string | null;
  file_name?: string | null;
  file_url?: string;
  belongs_to: "company_document" | "user_document";
  description?: string | null;
  uploaded_by?: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type IDocumentCreation = Optional<
  IDocument,
  | "id"
  | "uuid"
  | "user_id"
  | "company_id"
  | "document_type"
  | "document_number"
  | "file_name"
  | "description"
  | "uploaded_by"
  | "createdAt"
  | "updatedAt"
>;

export interface IDocumentInstance
  extends Model<IDocument, IDocumentCreation>,
    IDocument {}

export default (sequelize: Sequelize) => {
  const Document = sequelize.define<IDocumentInstance>(
    "Document",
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
        allowNull: true,
      },
      company_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
      document_type: {
        type: DataTypes.ENUM(
          "aadhaar",
          "pan",
          "driving_license",
          "passport",
          "voter_id",
          "passbook",
          "gst_certificate",
          "company_registration",
          "others"
        ),
        defaultValue: "others",
      },
      document_number: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      file_name: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      file_url: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      belongs_to: {
        type: DataTypes.ENUM("company_document", "user_document"),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      uploaded_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
    },
    {
      tableName: "documents",
      timestamps: true,
    }
  );

  // ✅ Define associations properly
  (Document as any).associate = (models: any) => {
    Document.belongsTo(models.Users, {
      foreignKey: "user_id",
      as: "users",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });

    Document.belongsTo(models.Company, {
      foreignKey: "company_id",
      as: "company",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });

    Document.belongsTo(models.Users, {
      foreignKey: "uploaded_by",
      as: "uploader",
      onDelete: "SET NULL",
      onUpdate: "CASCADE",
    });
  };

  return Document;
};
