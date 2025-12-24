// config/dbs.ts
import dotenv from 'dotenv';
dotenv.config();
import { Sequelize, DataTypes } from "sequelize";
import LeavingReasons from '../models/LeavingReasons.js';
import Salary from '../models/Salary.js';
import SalarySlip from '../models/SalarySlip.js';
import PaidSalary from '@/models/PaidSalary.js';
import SalaryComponents from '@/models/SalaryComponents.js';
import Designation from '../models/Designation.js';
import UserRole from '../models/UserRole.js';
import Attachment from '../models/Attachment.js';
import Company from '@/models/Company.js';
import CompanyAddress from '@/models/CompanyAddress.js';
import Users from '@/models/Users.js';
import UserEmergencyContacts from '@/models/UserEmergencyContacts.js';
import UserAddress from '@/models/UserAddress.js';
import UserBankDetails from '@/models/UserBankDetails.js';
import UserEducationDetails from '@/models/UserEducationDetails.js';
import UserExperienceDetails from '@/models/UserExperienceDetails.js';
import UserLeaves from '@/models/UserLeaves.js';
import UserLoans from '@/models/UserLoans.js';
import Documents from '@/models/Documents.js';
import Family from '@/models/Family.js';
import FamilyMember from '@/models/FamilyMember.js';
import UserDesignation from '@/models/UserDesignation.js';


const dbName: string = process.env.DATABASE_NAME as string;
const dbUser: string = process.env.DATABASE_USER as string;
const dbPassword: string = process.env.DATABASE_PASSWORD as string;
const sequelize: Sequelize = new Sequelize(dbName, dbUser, dbPassword, {
      host: 'localhost',
      port: 3306,
      dialect: 'mysql'
});

const db: any = {
  Sequelize,
  sequelize,
  Designation: Designation(sequelize),
  LeavingReasons: LeavingReasons(sequelize),
  UserRole: UserRole(sequelize),

  Attachment: Attachment(sequelize),
  SalarySlip: SalarySlip(sequelize),

  Company:Company(sequelize),
  CompanyAddress:CompanyAddress(sequelize),
  Salary: Salary(sequelize),
  SalaryComponents:SalaryComponents(sequelize),
  PaidSalary:PaidSalary(sequelize),

  Users:Users(sequelize),
  UserAddress:UserAddress(sequelize),
  UserBankDetails:UserBankDetails(sequelize),
  UserEducationDetails:UserEducationDetails(sequelize),
  UserEmergencyContacts:UserEmergencyContacts(sequelize),
  UserExperienceDetails:UserExperienceDetails(sequelize),
  UserLeaves:UserLeaves(sequelize),
  UserLoans:UserLoans(sequelize),
  Family:Family(sequelize),
  FamilyMember:FamilyMember(sequelize),
  UserDesignation:UserDesignation(sequelize),
  Documents:Documents(sequelize),

};

Object.keys(db).forEach(modelName => {
      if (db[modelName] && db[modelName].associate) {
            db[modelName].associate(db);
      }
});

// Export the db object
export default db;
