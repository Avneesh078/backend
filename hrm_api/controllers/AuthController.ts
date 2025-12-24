import db from "@/config/dbs";
import { Request, Response } from "express";
import asyncHandler from "../middlewares/asyncHandler.js";
import generateToken from "@/utils/jwt.js";
const { Users, Company } = db;


export const login = async (req: Request, res: Response) => {
      const { email, password } = req.body;

      try {
            if (!email || !password) {
                  return res.status(400).json({ msg: "Please enter email and password" });
            }

            const user = await Users.findOne({ where: { email } });
            if (!user) {
                  return res.status(400).json({ msg: "Invalid email or password" });
            }

            const isMatch = await user.matchPassword(password);
            if (!isMatch) {
                  return res.status(400).json({ msg: "Invalid email or password" });
            }

            // ✅ allow super_admin
            if (!["super_admin", "admin", "employee"].includes(user.user_role)) {
                  return res.status(403).json({ msg: "Not authorized" });
            }

            const token = await generateToken(res, user.id);
            // ---------- SESSION ----------
            req.session.user_id = user.id;
            req.session.role = user.user_role;

            let companyName: string | null = null;

            if (user.user_role !== "super_admin") {
                  req.session.company_id = user.company_id;

                  const company = await Company.findByPk(user.company_id);
                  companyName = company?.name || null;

                  req.session.company_name = companyName;
            } else {
                  // super admin → no default company
                  req.session.company_id = null;
                  req.session.company_name = null;
            }

            return res.json({
                  msg: "Login successful",
                  data: {
                        token,
                        role: user.user_role,
                        id: user.id,
                        name: `${user.first_name} ${user.last_name}`,
                        email: user.email,
                        image: user.image_url,
                        company_name: companyName,
                        company_id: req.session.company_id,
                  },
            });
      } catch (error) {
            console.error(error);
            return res.status(500).json({ msg: "Server error" });
      }
};





export const switchCompany = async (req: Request, res: Response) => {
      const role = req.session.role;

      if (!["admin", "super_admin"].includes(role)) {
            return res.status(403).json({ msg: "Not allowed to switch company" });
      }

      const companyId = Number(req.params.id);
      if (!companyId) {
            return res.status(400).json({ msg: "Invalid company id" });
      }

      const company = await Company.findByPk(companyId);
      if (!company) {
            return res.status(404).json({ msg: "Company not found" });
      }

      // super_admin → can switch freely
      // admin → optionally check mapping table (admin_companies)
      req.session.company_id = companyId;
      req.session.company_name = company.name;

      return res.json({
            msg: "Company switched successfully",
            active_company_id: companyId,
            company_name: company.name,
      });
};
