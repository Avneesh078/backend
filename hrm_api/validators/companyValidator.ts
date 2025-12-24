import { ICompany } from "@/models/Company";
import { ICompanyAddress } from "@/models/CompanyAddress";
import Joi from "joi";

export const companySchema = Joi.object<ICompany>({
      id:Joi.number().allow(null, ""),
      name: Joi.string().max(255).required(),
      legal_name: Joi.string().allow(null, ""),
      registration_number: Joi.string().allow(null, ""),
      gst_number: Joi.string().allow(null, ""),
      pan_number: Joi.string().allow(null, ""),
      tan_number: Joi.string().allow(null, ""),
      cin_number: Joi.string().allow(null, ""),
      email: Joi.string().email().allow(null, ""),
      phone: Joi.string().allow(null, ""),
      website: Joi.string().uri().allow(null, ""),
      company_type: Joi.string().allow(null, ""),
            // .valid("private", "public", "government", "startup", "ngo")
            // .required(),
      industry_type: Joi.string().allow(null, ""),
      logo_url: Joi.string().uri().allow(null, ""),
      tagline: Joi.string().allow(null, ""),
      status: Joi.string()
            .valid("active", "inactive", "suspended", "closed")
            .default("active"),
});

export const addressSchema = Joi.object<ICompanyAddress>({
      id:Joi.number().allow(null, ""),
      address_type:Joi.string().allow(null, ""),
            // .valid("head_office", "branch_office", "warehouse", "billing", "other")
            // .required(),
      address_line1: Joi.string().allow(null, ""),
      address_line2: Joi.string().allow(null, ""),
      landmark: Joi.string().allow(null, ""),
      city: Joi.string().allow(null, ""),
      state: Joi.string().allow(null, ""),
      country: Joi.string().allow(null, ""),
      postal_code: Joi.string().allow(null, ""),
      is_primary: Joi.boolean().allow(null, ""),
});