import { Request, Response, NextFunction } from 'express';
import { Model, Sequelize } from 'sequelize';

// Database Models Interface
export interface DatabaseModels {
  Sequelize: typeof Sequelize;
  sequelize: Sequelize;
  Employee: Model<any, any>;
  SalaryDetails: Model<any, any>;
  Config: Model<any, any>;
  Salary: Model<any, any>;
  Designation: Model<any, any>;
  UserRole: Model<any, any>;
  Attachment: Model<any, any>;
  SalarySlip: Model<any, any>;
}

// User Types
export interface UserAttributes {
  id?: number;
  company_id: number;
  uuid?: string;
  first_name: string;
  last_name: string;
  father_name: string;
  mother_name: string;
  marital_status: 'married' | 'unmarried' | 'engaged';
  phone: string;
  email: string;
  password: string;
  role: 'employee' | 'admin';
  pan_number?: string;
  aadhar_number?: string;
  dob?: Date;
  gender?: 'male' | 'female' | 'other';
  joined_date?: Date;
  reliving_date?: Date;
  designation?: number;
  status: 'active' | 'inactive' | 'relived' | 'terminated';
  user_role?: string;
  current_designation?: string;
  image_url?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserInstance extends Model<UserAttributes>, UserAttributes {
  matchPassword(enteredPassword: string): Promise<boolean>;
}

// Salary Types
export interface SalaryAttributes {
  id?: number;
  employee_id: number;
  basic_salary: number;
  hra: number;
  da: number;
  ta: number;
  pf: number;
  esi: number;
  total_earnings: number;
  total_deductions: number;
  net_salary: number;
  month: string;
  year: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SalaryInstance extends Model<SalaryAttributes>, SalaryAttributes {}

// Salary Details Types
export interface SalaryDetailsAttributes {
  id?: number;
  employee_id: number;
  salary_id: number;
  component_name: string;
  component_type: 'earning' | 'deduction';
  amount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SalaryDetailsInstance extends Model<SalaryDetailsAttributes>, SalaryDetailsAttributes {}

// Salary Slip Types
export interface SalarySlipAttributes {
  id?: number;
  month: string;
  year: number;
  file_path: string;
  generated_at: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SalarySlipInstance extends Model<SalarySlipAttributes>, SalarySlipAttributes {}

// Designation Types
export interface DesignationAttributes {
  id?: number;
  name: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface DesignationInstance extends Model<DesignationAttributes>, DesignationAttributes {}

// User Role Types
export interface UserRoleAttributes {
  id?: number;
  role_name: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserRoleInstance extends Model<UserRoleAttributes>, UserRoleAttributes {}

// Config Types
export interface ConfigAttributes {
  id?: number;
  key: string;
  value: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ConfigInstance extends Model<ConfigAttributes>, ConfigAttributes {}

// Attachment Types
export interface AttachmentAttributes {
  id?: number;
  employee_id: number;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  uploaded_at: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AttachmentInstance extends Model<AttachmentAttributes>, AttachmentAttributes {}

// Request/Response Types
export interface AuthenticatedRequest extends Request {
  user?: UserAttributes;
  token?: string;
  id?: number;
}

// export interface UploadRequest extends Request {
//   files?: { [fieldname: string]: Express.Multer.File[] } | Express.Multer.File[] | undefined;
// }

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  first_name: string;
  last_name: string;
  father_name: string;
  mother_name: string;
  marital_status: 'married' | 'unmarried' | 'engaged';
  phone: string;
  email: string;
  password?: string;
  role: 'employee' | 'admin';
  pan_number?: string;
  aadhar_number?: string;
  dob?: Date;
  gender?: 'male' | 'female' | 'other';
  joined_date?: Date;
  designation?: number;
}

export interface UpdateUserRequest {
  first_name?: string;
  last_name?: string;
  father_name?: string;
  mother_name?: string;
  marital_status?: 'married' | 'unmarried' | 'engaged';
  phone?: string;
  email?: string;
  role?: 'employee' | 'admin';
  pan_number?: string;
  aadhar_number?: string;
  dob?: Date;
  gender?: 'male' | 'female' | 'other';
  joined_date?: Date;
  designation?: number;
}

export interface ResetPasswordRequest {
  password: string;
}

export interface ApiResponse<T = any> {
  msg?: string;
  message?: string;
  data?: T;
  error?: any;
  users?: T[];
  totalCount?: number;
  page?: number;
  totalPages?: number;
  config?: ConfigInstance[];
  hr_designation?: DesignationInstance[];
  hr_user_role?: UserRoleInstance[];
}

// Pagination Types
export interface PaginationQuery {
  page?: string |any;
  limit?: string|any;
  orderBy?: string|any;
  email?: string|any;
  order?:string|any;
  search?:string|any;
}

// JWT Types
export interface JwtPayload {
  id: number;
  iat?: number;
  exp?: number;
}

// Middleware Types
export type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<any>;

// Error Types
export interface CustomError extends Error {
  statusCode?: number;
}
