// validators/attendanceValidator.ts
import Joi from "joi";

export const attendanceSchema = Joi.object({
      employee_id: Joi.number().required(),
      date: Joi.date().required(),
      status: Joi.string().valid('present','absent','half_day').required(),
});
