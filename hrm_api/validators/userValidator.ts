// validators/userValidator.ts
import { IDocument } from '@/models/Documents';
import { IUserAddress } from '@/models/UserAddress';
import { IUserBankDetail } from '@/models/UserBankDetails';
import { IUserEducationDetail } from '@/models/UserEducationDetails';
import { IUserEmergencyContact } from '@/models/UserEmergencyContacts';
import { IUserExperienceDetail } from '@/models/UserExperienceDetails';
import { IUser } from '@/models/Users';
import Joi from 'joi';

// export const user = Joi.object({
//       first_name: Joi.string()
//             .max(100)
//             .required()
//             .custom((value: string) => {
//                   return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
//             }),

//       last_name: Joi.string()
//             .max(100)
//             .required()
//             .custom((value: string) => {
//                   return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
//             }),
//       email: Joi.string()
//             .email()
//             .max(100)
//             .required()
//             .custom((value: string) => {
//                   return value.toLowerCase();
//             }),
//       father_name: Joi.string()
//             .max(100)
//             .optional()
//             .allow('', null),
//       gender: Joi.optional(),
//       mobile: Joi.string()
//             .pattern(/^[1-9]\d{9}$/)
//             .required()
//             .messages({
//                   'string.empty': 'Mobile number is required',
//                   'string.pattern.base': 'Mobile number must be a valid 10-digit number',
//             }),
//       employee_code: Joi.number().optional().allow('', null),

//       date_of_joining: Joi.date()
//             .required(),

//       date_of_leaving: Joi.string().optional().allow('', null),

//       leaving_reason: Joi.string().optional().allow('', null),

//       permanent_account_number: Joi.string()
//             .allow(null).optional().allow('', null),

//       aadhaar_number: Joi.string()
//             .allow(null, ''),

//       current_designation: Joi.string()
//             .required(),

//       unified_account_number: Joi.string()
//             .allow(null, ''),

//       user_role: Joi.string()
//             .valid('admin', 'hr_admin', "manager", "director", "employee")
//             .allow(null),
//       image_url: Joi.string().optional().allow('', null),

//       bank_name: Joi.string().optional().allow('', null),
//       bank_account_number: Joi.string().optional().allow('', null),
//       salary_slip_generated: Joi.boolean().optional().allow('', null),
//       email_send: Joi.boolean().optional().allow('', null),
//       pf_account_number: Joi.string().optional().allow('', null),
// });

export const personal_infoSchema = Joi.object<IUser>({
  id: Joi.number().allow(null).optional(),

  first_name: Joi.string().trim().required(),
  last_name: Joi.string().trim().required(),

  email: Joi.string()
    .email({ tlds: false })
    .required(),

  secondary_email: Joi.string()
    .allow(null, "")
    .optional()
    .custom((value, helpers) => {
      if (!value) return value;

      const { email } = helpers.state.ancestors[0];
      if (value === email) {
        return helpers.error("any.custom", {
          message: "Primary and secondary email cannot be the same",
        });
      }
      return value;
    })
    .email({ tlds: false }),

  password: Joi.string().allow("").optional(),

  mobile: Joi.string()
    .pattern(/^[0-9]{10}$/)
    .required(),

  gender: Joi.string().required(),

  marital_status: Joi.string()
    .valid("unmarried", "married", "engaged")
    .required(),

  date_of_marriage: Joi.string().allow("").optional(),

  date_of_joining: Joi.date().allow("").optional(),

  date_of_leaving: Joi.string().allow("").optional(),

  leaving_reason: Joi.string().allow(null, "").optional(),

  leaving_reason_text: Joi.string().allow(null, "").optional(),

  user_role: Joi.string().required(),

  current_designation_id: Joi.number().allow(null,"").optional(),

  image_url: Joi.string().allow(null, "").optional(),

  employee_code: Joi.string().allow(null, "").optional(),

  company_address_id: Joi.number().allow(null).optional(),
});


export const emergency_contactSchema = Joi.object<IUserEmergencyContact>({
      id: Joi.number().allow(null, "").optional(),
      contact_name: Joi.string().required(),
      relation: Joi.string().required(),
      phone_number: Joi.string()
            .pattern(/^[0-9]{10}$/)
            .required()
            .messages({
                  "string.pattern.base": "Phone number must be 10 digits",
            }),
      email: Joi.string().email({ tlds: false }).required(),
      address: Joi.string().required(),
});

export const addressSchema = Joi.object<IUserAddress>({
      id: Joi.number().allow(null, "").optional(),
      type: Joi.string().required(),
      house_no: Joi.string().required(),
      street: Joi.string().required(),
      city: Joi.string().required(),
      district: Joi.string().required(),
      state: Joi.string().required(),
      country: Joi.string().required(),
      pin_code: Joi.string()
            .pattern(/^[0-9]{6}$/)
            .required()
            .messages({
                  "string.pattern.base": "PIN code must be 6 digits",
            }),
});

export const documentSchema = Joi.object<IDocument>({
      id: Joi.number().allow(null, "").optional(),
      document_type: Joi.string().required(),
      document_number: Joi.string().required(),
      // file_name: Joi.string().allow(""),
      // file_url: Joi.string().uri().allow(""),
      // belongs_to: Joi.string().required(),
      description: Joi.string().allow(null, "").optional(),

});

export const bank_detailsSchema = Joi.object<IUserBankDetail>({
      id: Joi.number().allow(null, "").optional(),
      bank_name: Joi.string().required(),
      branch_name: Joi.string().required(),
      account_number: Joi.string().required(),
      ifsc_code: Joi.string()
            .pattern(/^[A-Z]{4}0[A-Z0-9]{6}$/)
            .required()
            .messages({
                  "string.pattern.base": "Invalid IFSC code format",
            }),
      is_primary: Joi.boolean().required(),
});

export const educationSchema = Joi.object<IUserEducationDetail>({
      id: Joi.number().allow(null, "").optional(),
      institution_name: Joi.string().required(),
      courses_type: Joi.string().required(),
      start_year: Joi.string().required(),
      end_year: Joi.string().required(),
      percentage: Joi.string().allow(""),
      max_education: Joi.string().allow("null"),
      education_type: Joi.string().allow("null"),
      document_type: Joi.string().allow(""),
      document_url: Joi.string().uri().allow(""),
});

export const work_experienceSchema = Joi.object<IUserExperienceDetail>({
      id: Joi.number().allow(null, "").optional(),
      company_name: Joi.string().required(),
      job_title: Joi.string().required(),
      employment_type: Joi.string().allow(null, ""),
      location: Joi.string().allow(""),
      start_date: Joi.date().required(),
      end_date: Joi.date().allow(null),
      currently_working: Joi.string().allow(""),
      responsibilities: Joi.string().allow(""),
      technologies_used: Joi.string().allow(""),
      reference_contact: Joi.string().allow(""),
      certificate_url: Joi.string().uri().allow(""),
});

export const familySchema = Joi.object({
      id: Joi.number().optional().allow(null),   // <--- FIXED
      father_name: Joi.string().allow(null, ""),
      mother_name: Joi.string().allow(null, ""),
      spouse_name: Joi.string().allow(null, ""),

      brothers: Joi.array()
            .items(
                  Joi.object({
                        id: Joi.number().optional().allow(null),   // <--- FIXED
                        name: Joi.string().required(),
                        type: Joi.string().valid("brother").default("brother")
                  })
            )
            .default([]),

      sisters: Joi.array()
            .items(
                  Joi.object({
                        id: Joi.number().optional().allow(null),   // <--- FIXED
                        name: Joi.string().required(),
                        type: Joi.string().valid("sister").default("sister")
                  })
            )
            .default([]),

}).allow(null);
