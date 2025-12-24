// routes/salaryslipRoutes.ts
import express from "express";
import { Router } from "express";

const router: Router = express.Router();

import { createSalarySlip } from "../controllers/SalarySlipController.js";

router.post('/generate-slip', createSalarySlip);

export default router;
