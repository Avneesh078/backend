import asyncHandler from "../middlewares/asyncHandler.js";
import db from "../config/dbs.js";
import { Request, Response } from "express";
import Joi from "joi";
import { companySchema, addressSchema } from "@/validators/companyValidator.js";
import { PaginationQuery } from "@/types/index.js";
import { Op, where } from "sequelize";
import { ICompanyAddress } from "@/models/CompanyAddress.js";

const { Company, CompanyAddress, sequelize } = db;


export const companyLogin = async (req: Request, res: Response) => {
      try {
            const { id } = req.params;

            const company = await Company.findOne({ where: { id } });
            const companyAddress = await CompanyAddress.findOne({
                  where: { company_id: id, address_type: "head_office" },
            });

            if (!company || !companyAddress) {
                  return res.status(400).json({ msg: "Invalid company" });
            }

            req.session.company_id = company.id;
            req.session.company_name = company.name;
            req.session.company_email = company.email;
            req.session.company_address_id = companyAddress.id;
            req.session.address_type = companyAddress.address_type;

            req.session.save((err: any) => {
                  if (err) {
                        console.error("Session save error:", err);
                        return res.status(500).json({ msg: "Session error" });
                  }
                  return res.json({
                        msg: "Company Changed Successfully!",
                        company_id: company.id,
                        company_address_id: companyAddress.id,
                        data:req.session.company_name,
                  });

            });
       return res.status(500).json({ msg: "Success" });
      } catch (error) {
            return res.status(500).json({ msg: "Server error", error });
      }
};

const companyLogout = (req: Request, res: Response) => {
      req.session.destroy(() => {
            res.clearCookie("connect.sid");
            return res.json({ msg: "Logged out successfully" });
      });
};

const createCompany = asyncHandler(async (req: Request, res: Response) => {
      const transaction = await sequelize.transaction();

      try {
            const { company, address=[] } = req.body;

            const { error: companyError, value: validCompany } = companySchema.validate(company);
            if (companyError) {
                  await transaction.rollback();
                  return res.status(400).json({
                        success: false,
                        msg: companyError.details?.[0]?.message || "Company validation error",
                  });
            }

            const existingCompany = await Company.findOne({
                  where: {
                        [db.Sequelize.Op.or]: [
                              { name: validCompany.name },
                              validCompany.registration_number ? { registration_number: validCompany.registration_number } : {},
                              validCompany.email ? { email: validCompany.email } : {},
                        ],
                  },
            });

            if (existingCompany) {
                  await transaction.rollback();
                  return res.status(409).json({
                        success: false,
                        msg: "Company already exists with the same name, registration number, or email.",
                  });
            }

            //  Create company
            const companyData = await Company.create(validCompany, { transaction });

            //  If company creation failed
            if (!companyData) {
                  await transaction.rollback();
                  return res.status(400).json({ success: false, msg: "Failed to create company" });
            }

            // If address provided, validate & create
            if (address) {
                  const { error: addressError, value: validAddress } = Joi.array().items(addressSchema).validate(address);
                  if (addressError) {
                        await transaction.rollback();
                        return res.status(400).json({
                              success: false,
                              msg: addressError.details?.[0]?.message || "Address validation error",
                        });
                  }

                  await CompanyAddress.bulkCreate(
                        validAddress.map((ad:any)=>
                         ({ ...ad, company_id: companyData.id })),
                        { transaction }
                  );
            }

            await transaction.commit();

            return res.status(201).json({
                  msg: "Company created successfully",
            });
      } catch (error: any) {
            await transaction.rollback();
            console.error("Error in createCompany:", error);
            return res.status(500).json({
                  success: false,
                  msg: "Internal server error",
                  error: error.message,
            });
      }
});

const updateCompany = asyncHandler(async (req: Request, res: Response) => {
      const transaction = await sequelize.transaction();
      // const company_id = req.params.company_id;

      try {
            const { data,id} = req.body;
            const { company, address=[] } = data;

            const { error, value } = companySchema.validate(company);
            if (error) {
                  await transaction.rollback();
                  return res.status(400).json({
                        success: false,
                        msg: error.details?.[0]?.message || "Company validation error",
                  });
            }
            const existingCompany = await Company.findOne({
                  where: { id: id },
            });

            await existingCompany.update(value, { transaction });
            /* ---------- ADDRESS VALIDATION ---------- */
            if (Array.isArray(address) && address.length > 0) {
                  const { error: addressError, value: validAddresses } =
                        Joi.array().items(addressSchema).validate(address);

                  if (addressError) {
                        await transaction.rollback();
                        return res.status(400).json({
                              success: false,
                              msg: addressError?.details[0]?.message,
                        });
                  }

                  /* ---------- UPSERT ADDRESSES ---------- */
                  for (const addr of validAddresses) {
                        if (addr.id) {
                              // UPDATE
                              await CompanyAddress.update(
                                    { ...addr },
                                    {
                                          where: { id: addr.id, company_id:id },
                                          transaction,
                                    }
                              );
                        } else {
                              // CREATE
                              await CompanyAddress.create(
                                    { ...addr, company_id:id },
                                    { transaction }
                              );
                        }
                  }
            }

            await transaction.commit();

            return res.status(200).json({
                  msg: "Company updated successfully",
            });

      } catch (error: any) {
            await transaction.rollback();
            console.error("Error in updateCompany:", error);
            return res.status(500).json({
                  success: false,
                  msg: "Internal server error",
                  error: error.message,
            });
      }
});


const companies = asyncHandler(async (req: Request, res: Response) => {
      try {
            const {
                  page = 1,
                  limit = 10,
                  orderBy = "id",
                  order = "ASC",
                  email,
                  search,
            }: PaginationQuery = req.query;

            const { role, company_id } = req.session;

            /* ---------------- role check ---------------- */
            if (role === "employee") {
                  return res.status(403).json({ msg: "Unauthorized access" });
            }

            /* ---------------- pagination ---------------- */
            const pageNum = Number(page) || 1;
            const limitNum = Number(limit) || 10;
            const offset = (pageNum - 1) * limitNum;

            /* ---------------- ordering ---------------- */
            const validColumns = ["id", "name", "email", "phone", "company_type", "industry_type"];
            const orderByColumn = validColumns.includes(orderBy as string) ? orderBy : "id";
            const orderDirection = order?.toUpperCase() === "DESC" ? "DESC" : "ASC";

            /* ---------------- where clause ---------------- */
            const whereClause: any = {};

             

            if (role === "admin") {
                  whereClause.id = company_id;
            }

            if (search) {
                  whereClause[Op.or] = [
                        { name: { [Op.like]: `%${search}%` } },
                        { legal_name: { [Op.like]: `%${search}%` } },
                        { email: { [Op.like]: `%${search}%` } },
                        { registration_number: { [Op.like]: `%${search}%` } },
                       
                  ];
            }

            if (email) {
                  whereClause.email = { [Op.eq]: email };
            }

            /* ---------------- query ---------------- */
            const { count, rows } = await Company.findAndCountAll({
                  where: whereClause,
                  attributes: ["id", "name", "email", "phone", "company_type", "industry_type"],
                  include: [
                        {
                              model: CompanyAddress,
                              as: "address",
                              attributes: ["id", "address_type", "address_line1", "city", "state", "country"],
                        },
                  ],
                  order: [[orderByColumn, orderDirection]],
                  limit: limitNum,
                  offset,
            });

            return res.status(200).json({
                  pagination: {
                        total: count,
                        totalPages: Math.ceil(count / limitNum),
                        currentPage: pageNum,
                        limit: limitNum,
                  },
                  data: rows,
            });
      } catch (error: any) {
            console.error("Error fetching companies:", error);
            return res.status(500).json({
                  success: false,
                  message: "Internal Server Error",
            });
      }
});




const currentCompany = async (req: Request, res: Response) => {
      try {
            const company_id = req.params.company_id;
            console.log(company_id);
            if (!company_id) {
                  return res.status(401).json({ msg: "Session expired. Please login again." });
            }

            const company = await Company.findOne({
                  where: { id: company_id },
                  attributes:  { exclude: ["createdAt", "updatedAt"] },
                  include: [
                        {
                              model: CompanyAddress,
                              as: "address",
                              attributes:  { exclude: ["createdAt", "updatedAt"] },
                        }
                  ],
            });

            if (!company) {
                  return res.status(404).json({ msg: "Company not found" });
            }

            return res.status(200).json({
                  success: true,
                  data: company,
            });
      } catch (error: any) {
            console.error("Error fetching current company:", error);

            return res.status(500).json({
                  success: false,
                  msg: "Internal server error",
                  error: error.message,
            });
      }
};

const deleteCompany = asyncHandler(async (req: Request, res: Response) => {
      const transaction = await db.sequelize.transaction();
      try {
            const id = req.params.company_id
            const company = await Company.findByPk(id, { transaction });
            if (!company) {
                  return res.status(404).json({ msg: "Company not found" });
            }
            await company.destroy({transaction});
            delete req.session.company_id;
            await transaction.commit();
            return res.status(200).json({ msg: "Company deleted successfully!" });
      } catch (error) {
            await transaction.rollback();
            return res.status(500).json({ msg: "Internal server error",error});
      }
});


export { createCompany, companies,companyLogout ,updateCompany,currentCompany,deleteCompany}
