// routes/salaryRoutes.ts
import express from 'express';
import { Router } from 'express';
import { upload } from '../middlewares/upload.js';
import { 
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
} from '../controllers/SalaryController.js';

const router: Router = express.Router();

router.post('/upload/excel', uploadSalaryExcel);
router.post('/add/:id', addSalary);
router.get('/view/:id', viewSalary);
router.get('/', salary);
router.delete('delete/', deleteSalary);
router.post('/duplicate/', upload.single('file'), fetch_duplicate_salary);
router.get('/emp/paid/salary', getEmployeePaidSalaries);

/*=========================================loan routes=======================================*/
router.post('/apply', applyLoan);
router.put('/update/:id', updateLoan);
router.get('/get', loans);
router.get('/user-loan/:id', userLoan);




export default router;
