// controllers/SalaryController.ts
import XLSX from 'xlsx';
import fs from 'fs';
import { salarySchema } from '../validators/salaryValidator.js';
import db from "../config/dbs.js";
import { cleanNumber } from '../middlewares/helper.js';
import asyncHandler from '../middlewares/asyncHandler.js';
import { Request, Response } from 'express';
import { AuthenticatedRequest, PaginationQuery } from '../types/index.js';
import { loanValidationSchema } from '@/validators/loanValidator.js';
import { Op, where } from 'sequelize';


const { SalaryDetails, Users, Salary, UserLoans,SalarySlip } = db;

interface ExcelDetails {
  name: string;
  email: string;
  no_of_days: number | null;
  gratuity: number | null;
  employer_pf: number | null;
  basic_pay: number | null;
  house_rent_allowance: number | null;
  special_allowance: number | null;
  bonus: number | null;
  arrears: number | null;
  self_pf: number | null;
  loan_recovery: number | null;
  tax_deduction_at_source: number | null;
  net_pay: number | null;
}

interface SalaryData {
  excelDetails: ExcelDetails;
  existingDetails: any;
  isEmployeePresent: boolean;
}

interface SalaryUploadRequest {
  date: string;
  data: SalaryData[];
}

interface SalaryQuery {
  email?: string;
  month?: string;
}

interface AddSalaryRequest {
  gratuity?: number;
  employer_pf_actual?: number;
  actual_basic?: number;
  actual_hra?: number;
  actual_special_allowances?: number;
  effective_date: string;
}

const fetch_duplicate_salary = async (req: Request, res: Response) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "No file uploaded" });
    const company_id = req.session.company_id;
    const rawDate = new Date(req.body.date);
    if (isNaN(rawDate.getTime())) return res.status(400).json({ error: "Invalid salary date format" });

    const normalizedDate = new Date(rawDate.getFullYear(), rawDate.getMonth());
    const salaryMonth = `${normalizedDate.getFullYear()}-${String(normalizedDate.getMonth() + 1).padStart(2, '0')}-01`;
    console.log('rawDate',rawDate);
    console.log('normalizedDate',normalizedDate);
    console.log('salaryMonth',salaryMonth);
    // Read Excel
    const workbook = XLSX.readFile(file.path);
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) return res.status(400).json({ error: "No sheets found in Excel file" });
    const sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]!, { header: 1, defval: '' });

    const headers = sheetData[0] as string[];
    const dataRows = sheetData.slice(2) as any[][];

    // Fetch employees
    const employees = await Users.findAll({
      where:{company_id},
      attributes: ["id", "first_name", "last_name", "email"]
    });
    const employeeMap: { [key: string]: any } = {};
    employees.forEach((emp: any) => {
      if (emp.email) employeeMap[emp.email.trim().toLowerCase()] = emp;
    });

    let data: SalaryData[] = [];

    for (const [index, row] of dataRows.entries()) {
      if (!row.length) continue;
      const email = row[5]?.trim().toLowerCase();
      if (!email) continue;

      // Map row to object (Excel details)
      const rowData = headers.reduce((acc: any, header: string, i: number) => {
        acc[header] = row[i] ?? '';
        return acc;
      }, {});
      rowData.salary_month = salaryMonth;

      const excelDetails: ExcelDetails = {
        name: row[1],
        email: row[5],
        no_of_days: cleanNumber(row[11]),
        gratuity: cleanNumber(row[9]),
        employer_pf: cleanNumber(row[13]),
        basic_pay: cleanNumber(row[18]),
        house_rent_allowance: cleanNumber(row[19]),
        special_allowance: cleanNumber(row[21]),
        bonus: cleanNumber(row[20]),
        arrears: cleanNumber(row[22]),
        self_pf: cleanNumber(row[13]),
        loan_recovery: cleanNumber(row[26]),
        tax_deduction_at_source: cleanNumber(row[27]),
        net_pay: cleanNumber(row[29]),
      };

      let existingDetails = null;
      let isEmployeePresent = false;

      const emp = employeeMap[email];

      if (emp) {
        isEmployeePresent = true;

        const existingSalary = await Salary.findOne({
          where: { user_id: emp.id, salary_month: salaryMonth },
          raw: true,
        });

        if (existingSalary) {
          existingDetails = existingSalary;
        }
      }

      // Push to final response array
      data.push({
        excelDetails,
        existingDetails,
        isEmployeePresent
      });
    }

    return res.status(200).json({
      message: "Checked Excel salary entries",
      data
    });
  } catch (error) {
    console.error("Error while checking duplicate salary:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const uploadSalaryExcel = async (req: Request, res: Response) => {
  try {
    const { date, data }: SalaryUploadRequest = req.body;

    if (!date || isNaN(Date.parse(date + "-01"))) {
      return res.status(400).json({ error: "Invalid salary date format" });
    }
    // console.log(date);
    // normalize salary month
    const normalizedDate = new Date(date);
    const year = normalizedDate.getFullYear();
    const month = String(normalizedDate.getMonth() + 1).padStart(2, "0");
    const salaryMonth = `${year}-${month}-01`;
 console.log('date',date);
 console.log('salaryMonth',salaryMonth);
 console.log('date',date);
    // fetch all employees
    const employees = await Users.findAll();
    const employeeMap: { [key: string]: number } = {};
    employees.forEach((emp: any) => {
      if (emp.email) {
        employeeMap[emp.email.trim().toLowerCase()] = emp.id;
      }
    });

    const createdData: any[] = [];
    const updatedData: any[] = [];
    const errors: any[] = [];

    const existingSalaries = await Salary.findAll({
      where: { salary_month: salaryMonth },
    });

    const salarySet = new Set(existingSalaries.map((salary:any) => salary.user_id));

    for (const [index, row] of data.entries()) {
      const excel = row.excelDetails;
      const emailFromSheet = excel.email?.trim().toLowerCase();
      const matchedEmployeeId = employeeMap[emailFromSheet];

      // employee not found
      if (!matchedEmployeeId) {
        errors.push({
          row: index + 1,
          error: `Users with email '${emailFromSheet}' not found.`,
        });
        continue;
      }

      // skip absent employees
      if (!row.isEmployeePresent) {
        errors.push({
          row: index + 1,
          error: `Users '${emailFromSheet}' is marked absent.`,
        });
        continue;
      }

      if (salarySet.has(matchedEmployeeId)) {
        errors.push({
          row: index + 1,
          error: `Salary for '${emailFromSheet}' already exists.`,
        });
        continue;
      }

      if (!row.existingDetails) {
        // -------- CREATE --------
        const newRow = {
          user_id: matchedEmployeeId,
          salary_month: salaryMonth,
          no_of_days: cleanNumber(excel.no_of_days ?? 0),
          gratuity: cleanNumber(excel.gratuity ?? 0),
          employer_pf: cleanNumber(excel.employer_pf ?? 0),
          basic_pay: cleanNumber(excel.basic_pay ?? 0),
          house_rent_allowance: cleanNumber(excel.house_rent_allowance ?? 0),
          special_allowance: cleanNumber(excel.special_allowance ?? 0),
          bonus: cleanNumber(excel.bonus ?? 0),
          arrears: cleanNumber(excel.arrears ?? 0),
          self_pf: cleanNumber(excel.self_pf ?? 0),
          loan_recovery: cleanNumber(excel.loan_recovery ?? 0),
          tax_deduction_at_source: cleanNumber(excel.tax_deduction_at_source ?? 0),
          net_pay: cleanNumber(excel.net_pay ?? 0),
          email: emailFromSheet,
        };

        const created = await Salary.create(newRow);
        createdData.push(created);
      } else {
        // -------- UPDATE --------
        const existing = row.existingDetails;
        const updates: any = {};

        // compare each field
        for (const key of Object.keys(excel)) {
          let excelVal = excel[key as keyof ExcelDetails];
          let existingVal = existing[key];

          // normalize numeric string values
          if (!isNaN(existingVal)) {
            existingVal = parseFloat(existingVal);
          }

          if (excelVal !== existingVal) {
            updates[key] = excelVal;
          }
        }

        if (Object.keys(updates).length > 0) {
          await Salary.update(updates, {
            where: { id: existing.id },
          });
          updatedData.push({
            id: existing.id,
            updatedFields: updates,
          });
        }
      }
    }

    return res.status(200).json({
      message: "Salary upload successfully",
      createdCount: createdData.length,
      updatedCount: updatedData.length,
      errors,
    });
  } catch (err) {
    console.error("Error while uploading salary Excel:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const salary = async (req: Request, res: Response) => {
  try {
    const { email, month }: SalaryQuery = req.query;
   let  company_id = req.session.company_id

    const employeeWhere: any = {
      company_id:company_id
    };
    const salaryWhere: any = {};

    if (month) salaryWhere.salary_month = month;

    const sessionUserId = req.session.user_id;
    const sessionUserRole = req.session.role;

    if (sessionUserRole === "employee") {
      employeeWhere.id = sessionUserId;
      employeeWhere.company_id =company_id;
    }else if(sessionUserRole === "admin"){
       employeeWhere.company_id =company_id;
    }


    else {
      if (email) employeeWhere.email = email;
    }

    const data = await Users.findAll({
      attributes: [
        'id',
        'first_name',
        'last_name',
        'email',
        'current_designation_id',
        'user_role'
      ],
      where: Object.keys(employeeWhere).length ? employeeWhere : undefined,

      include: [
        {
          model: Salary,
          as: 'salary',
          attributes: ['salary_month', 'no_of_days', 'net_pay','salary_slip_generated','email_send'],
          where: Object.keys(salaryWhere).length ? salaryWhere : undefined,
          required: !!Object.keys(salaryWhere).length
        },
        {
          model: SalarySlip,
          as: 'slip',
          attributes: ['salary_slip_url', 'slip_name', 'month'],
          where:{month:month},
           required:false
        }
      ]
    });

    return res.status(200).json(data);

  } catch (error) {
    console.error('Error fetching salary details:', (error as Error).message);
    return res.status(500).json({ error: 'Internal server error' });
  }
};



const deleteSalary = async (req: Request, res: Response) => {
  try {
    const { user_id } = req.params;

    if (!user_id) {
      return res.status(400).json({ error: "user_id is required" });
    }

    // Delete records
    const deletedCount = await SalaryDetails.destroy({
      where: { user_id }
    });

    if (deletedCount === 0) {
      return res.status(404).json({ message: "No salary records found for this employee" });
    }

    return res.status(200).json({
      message: "Salary records deleted successfully",
      deletedCount,
    });
  } catch (error) {
    console.error("Error deleting salary:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const addSalary = asyncHandler(async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({
        message: "Users ID is required",
      });
    }

    const {
      gratuity,
      employer_pf_actual,
      actual_basic,
      actual_hra,
      actual_special_allowances,
      effective_date,
    }: AddSalaryRequest = req.body;

    const salary = await Salary.create({
      user_id: id,
      gratuity,
      employer_pf_actual,
      actual_basic,
      actual_hra,
      actual_special_allowances,
      effective_date,
    });

    return res.status(201).json({
      message: "Salary record added successfully",
    });
  } catch (error) {
    console.error("Error adding salary:", error);
    return res.status(500).json({
      message: "Failed to add salary record",
      error: (error as Error).message,
    });
  }
});

const viewSalary = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const company_id = req.session.company_id

    if (!id) {
      return res.status(400).json({ error: "Users ID is required" });
    }

    const data = await Users.findOne({
      where: { id, company_id},
      attributes: ["first_name", "last_name", "email", "current_designation_id", "user_role"],
      include: [
        {
          model: Salary,
          as: "salary",
          attributes: { exclude: ["createdAt", "updatedAt"] },
          where: { user_id: id },
          order: [["salary_month", "DESC"]],
        },
      ],
    });
    return res.status(200).json(data);
  } catch (error) {
    console.error("Error fetching salary details:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const getEmployeePaidSalaries = asyncHandler(async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = await SalaryDetails.findAll({
      attributes: ["salary_month"],
      include: [
        {
          model: Users,
          attributes: ["id", "first_name", "last_name", "email"],
        },
      ],
    });

    // Optional: flatten the data for frontend
    const result = data.map((item: any) => ({
      id: item.Users.id,
      salary_month: item.salary_month,
      first_name: item.Users.first_name,
      last_name: item.Users.last_name,
      email: item.Users.email,
    }));

    return res.status(200).json({ data: result });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ msg: "Something went wrong", error: (error as Error).message });
  }
});

const applyLoan = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();

  try {
    const user_id = req.session.user_id;

    if (!user_id) {
      return res.status(401).json({ message: "Session expired, login again" });
    }

    // Joi validation
    const { error, value } = loanValidationSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.details.map((d) => d.message),
      });
    }

    // Create Loan
    const loan = await UserLoans.create(
      { ...value, user_id },
      { transaction }
    );

    await transaction.commit();

    return res.status(201).json({
      success: true,
      msg: "Loan applied successfully",
      data: loan,
    });

  } catch (err: any) {
    if (!transaction.finished) await transaction.rollback();

    console.error("Loan creation error:", err);

    return res.status(500).json({
      message: "Internal server error",
      error: err.message,
    });
  }
};

const updateLoan = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();

  try {
    const user_id = req.params.id;
    const approver_id = req.session.user_id;

    if (!user_id) {
      return res.status(400).json({ message: "User ID required!" });
    }
    const { error, value } = loanValidationSchema.validate(req.body, {
      abortEarly: false,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.details.map((d) => d.message),
      });
    }

    // Add approver
    value.approver_id = approver_id;
    console.log(value);
    const [updatedCount] = await UserLoans.update(value, {
      where: { id: user_id },
      transaction,
    });

    if (updatedCount === 0) {
      await transaction.rollback();
      return res.status(404).json({
        message: "Loan not found or no changes applied",
      });
    }

    await transaction.commit();

    return res.status(200).json({
      msg: "Loan updated successfully",
      updated: updatedCount,
    });

  } catch (err: any) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    console.error("Loan update error:", err);

    return res.status(500).json({
      message: "Internal server error",
      error: err.message,
    });
  }
};




const loans = async (req: Request, res: Response) => {
  try {
    const { page, limit, orderBy, email }: PaginationQuery = req.query;

    const role = req.session.role;
    const loggedInUserId = req.session.user_id;
    const company_id = req.session.company_id;

    /* ---------------- pagination ---------------- */
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    const offset = (pageNum - 1) * limitNum;

    /* ---------------- ordering ---------------- */
    let order: any = [["id", "DESC"]];
    if (orderBy) {
      const [field, direction] = orderBy.split(":");
      if (field && ["ASC", "DESC"].includes(direction.toUpperCase())) {
        order = [[field, direction.toUpperCase()]];
      }
    }

    /* ---------------- where condition ---------------- */
    const whereCondition: any = {
      company_id,
    };

    // employee can see only own loan
    if (role === "employee") {
      whereCondition.id = loggedInUserId;
    }

    // 🔍 search by email OR name
    if (email) {
      whereCondition[Op.or] = [
        { email: { [Op.like]: `%${email}%` } },
        { first_name: { [Op.like]: `%${email}%` } },
        { last_name: { [Op.like]: `%${email}%` } },
      ];
    }

    /* ---------------- query ---------------- */
    const { rows, count } = await Users.findAndCountAll({
      attributes: ["id", "first_name", "last_name", "email", "user_role"],
      where: whereCondition,
      include: [
        {
          model: UserLoans,
          as: "loan",
          attributes: { exclude: ["createdAt", "updatedAt"] },
          required: true,

        },
      ],
      limit: limitNum,
      offset,
      order,
      // distinct: true, // ⭐ VERY IMPORTANT
    });

    return res.status(200).json({
      data: rows,
      pagination: {
        total: count,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(count / limitNum),
      },
    });
  } catch (error: any) {
    console.error("Loans fetch error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};



const userLoan = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id;
  const loansData: any = await UserLoans.findOne({
    attributes: { exclude: ["createdAt", "updatedAt"] },
    where: { id },
  });
  return res.status(200).json({ data: loansData });
})


export {
  uploadSalaryExcel,
  salary,
  fetch_duplicate_salary,
  deleteSalary,
  addSalary,
  viewSalary,
  getEmployeePaidSalaries,
  applyLoan,
  loans,
  userLoan,
  updateLoan
};
