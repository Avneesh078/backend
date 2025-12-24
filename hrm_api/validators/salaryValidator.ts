// validators/salaryValidator.ts
import Joi from 'joi';

export const salarySchema = Joi.object({
  employee_id: Joi.number().integer().required(),
  salary_month: Joi.date().required(),
  number_of_days: Joi.number().integer().min(0).max(31).required(),
  
  gratuity: Joi.number().precision(2).required(),
  employer_pf: Joi.number().precision(2).required(),
  basic_pay: Joi.number().precision(2).required(),
  house_rent_allowance: Joi.number().precision(2).required(),
  special_allowance: Joi.number().precision(2).required(),
  arrears: Joi.number().precision(2).required(),
  bonus: Joi.number().precision(2).required(),
  self_pf: Joi.number().precision(2).required(),
  loan_recovery: Joi.number().precision(2).required(),
  tax_deduction_at_source: Joi.number().precision(2).required(),
  final_payment: Joi.number().precision(2).required(),
});
