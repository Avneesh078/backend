import Joi from "joi";

// export const loanValidationSchema = Joi.object({
//   id: Joi.string().optional().allow(null, ''),

//   user_id: Joi.string().required().messages({
//     "string.empty": "User ID is required",
//   }),

//   company_id: Joi.string().optional().allow("", null),

//   loan_amount: Joi.number().required().messages({
//     "number.base": "Loan amount must be a number",
//     "any.required": "Loan amount is required",
//   }),

//   interest_rate: Joi.number().min(0).max(100).required().messages({
//     "number.base": "Interest rate must be a number",
//     "any.required": "Interest rate is required",
//   }),

//   loan_issue_date: Joi.date().required().messages({
//     "date.base": "Loan issue date must be a valid date",
//     "any.required": "Loan issue date is required",
//   }),

//   loan_duration_months: Joi.number().min(1).required().messages({
//     "number.base": "Loan duration must be a number",
//     "any.required": "Loan duration is required",
//   }),

//   loan_pay_mode: Joi.string()
//     .valid("UPI", "Cash", "Bank Transfer")
//     .required()
//     .messages({
//       "any.only": "Payment mode must be UPI, Cash, or Bank Transfer",
//       "any.required": "Payment mode is required",
//     }),

//   approver_id: Joi.string().required().messages({
//     "string.empty": "Approver ID is required",
//   }),

//   receiver_id: Joi.string().required().messages({
//     "string.empty": "Receiver ID is required",
//   }),

//   total_emi: Joi.number().required().messages({
//     "number.base": "Total EMI must be a number",
//     "any.required": "Total EMI is required",
//   }),

//   remaining_amount: Joi.number().min(0).required().messages({
//     "number.base": "Remaining amount must be a number",
//     "any.required": "Remaining amount is required",
//   }),

//   status: Joi.string()
//     .valid("pending", "approved", "rejected")
//     .required()
//     .messages({
//       "any.only":
//         "Status must be one of: pending, approved, rejected",
//       "any.required": "Loan status is required",
//     }),
// });

export const loanValidationSchema = Joi.object({
  id: Joi.string().optional().allow(null, ''),
  user_id: Joi.string().allow(null, "").optional(),
  loan_amount: Joi.string().allow(null, "").optional(),
  interest_rate: Joi.string().allow(null, "").optional(),
  loan_apply_date:Joi.string().allow(null, "").optional(),
  loan_issue_date:Joi.string().allow(null, "").optional(),
  loan_duration_months: Joi.number().allow(null, "").optional(),
  loan_pay_mode: Joi.string().allow(null, "").optional(),
  total_emi: Joi.number().allow(null, "").optional(),
  remaining_amount: Joi.number().allow(null, "").optional(),
  status: Joi.string().allow(null, "").optional(),
});