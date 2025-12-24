// utils/salarySlip.ts
import asyncHandler from "../middlewares/asyncHandler.js";
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { ToWords } from "to-words";
import dateFormat from "dateformat";
import db from "../config/dbs.js";
import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../types/index.js';

const { User, EmployeeSalary, SalaryComponents } = db;
import generatePDF from "./gentatePdf.js";

// __dirname replacement in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const validateData = (employee_id: number): string[] => {
      const errors: string[] = [];
      if (!employee_id) errors.push('employee_id ID is required.');
      return errors;
}

interface CreateSalarySlipRequest {
  employee_id: number;
}

const createSalarySlip = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { employee_id }: CreateSalarySlipRequest = req.body;

        const errors = validateData(employee_id);
        if (errors.length > 0) {
            return res.status(400).json({ errors });
        }

        const user = await User.findByPk(employee_id);
        if (!user) {
            return res.status(404).json({ msg: "User not found" });
        }

        const salary = await EmployeeSalary.findOne({ where: { employee_id: employee_id } });
        if (!salary) {
            return res.status(404).json({ msg: "Salary data not found" });
        }

        // Convert number into word
        const toWords = new ToWords();
        const salary_in_word = toWords.convert(salary.final_payment, { currency: true });
        const date_of_joining = dateFormat(user.joined_date, "yyyy-mm-dd h:MM:ss");

        const htmlContent = `<!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Pay Slip</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                background-color: #f5f5f5;
                width: 100%;
                height: 100%;
                font-size: 12px;
            }
            .container {
                width: 95%;
                height: 100%;
                margin: auto;
                border: 1px solid #000;
                padding: 5px;
            }
            .header {
                text-align: center;
            }
            .details, .earnings, .deductions, .netpay, .employer-contribution {
                width: 100%;
                margin-top: 20px;
                border-collapse: collapse;
            }
            .details th, .details td, .earnings th, .earnings td, .deductions th, .deductions td, .netpay th, .netpay td, .employer-contribution th, .employer-contribution td {
                border: 1px solid #000;
                margin-bottom: 3px;
                text-align: left;
            }
            .signature {
                margin-top: 20px;
                text-align: right;
            }
            .header h2, .header p {
                margin: 0px;
                padding: 0px;
            }
            .container h3 {
                margin-bottom: 0px;
            }
            .employer-contribution, .deductions, .earnings {
                padding-top: 0px;
                margin-top: 0px;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h2>BEGANTO SOFTWARE SOLUTIONS PRIVATE LIMITED</h2>
                <p>503, CHOKHANI SQUARE, SECTOR 18 NOIDA-201301 UTTAR PRADESH</p>
                <p>Phone: 0120-4366094 | e-Mail: sachin.paliwal@beganto.com</p>
                <p>PF No.: MRNOI2653235000 | PAN: AAKCB7352F | TAN: MRTB06251A</p>
                <h3>Pay Slip For the Month of ${dateFormat(new Date(), "mmmm yyyy")}</h3>
            </div>
            
            <table class="details">
                <tr>
                    <th>Employee Name</th>
                    <td>${user.first_name} ${user.last_name}</td>
                    <th>Employee Code</th>
                    <td>0017</td>
                </tr>
                <tr>
                    <th>Father's Name</th>
                    <td>${user.father_name}</td>
                    <th>DOJ</th>
                    <td>${date_of_joining}</td>
                </tr>
                <tr>
                    <th>PAN</th>
                    <td>${user.pan_number}</td>
                    <th>Bank A/c No.</th>
                    <td></td>
                </tr>
                <tr>
                    <th>PF A/c No</th>
                    <td>N.A.</td>
                    <th>Bank Name</th>
                    <td></td>
                </tr>
                <tr>
                    <th>Pay Mode</th>
                    <td>TRANSFER</td>
                    <th>Gender</th>
                    <td>${user.gender}</td>
                </tr>
                <tr>
                    <th>E-Mail</th>
                    <td>${user.email}</td>
                    <th>UAN</th>
                    <td>${user.aadhar_number}</td>
                </tr>
                <tr>
                    <th>Mobile</th>
                    <td>${user.phone}</td>
                    <th>Month Days</th>
                    <td>30</td>
                </tr>
                <tr>
                    <th>Total Paid Days</th>
                    <td>30</td>
                    <th></th>
                    <td></td>
                </tr>
            </table>
             <h3>Earnings</h3>
            <table class="earnings">
                <tr>
                    <th>Description</th>
                    <th>Scale Rupees</th>
                    <th>Amount Rupees</th>
                </tr>
                <tr>
                    <td>BASIC SALARY</td>
                    <td>${salary.basic_salary}</td>
                    <td>${salary.basic_salary}</td>
                </tr>
                <tr>
                    <td>HRA</td>
                    <td>45000.00</td>
                    <td>45000.00</td>
                </tr>
                <tr>
                    <th>Total Earnings</th>
                    <th>120,000.00</th>
                    <th>219,483.00</th>
                </tr>
            </table>
    
            <h3>Deductions</h3>
            <table class="deductions">
                <tr>
                    <th>Description</th>
                    <th>Scale Rupees</th>
                    <th>Amount Rupees</th>
                </tr>
                <tr>
                    <td>Nil</td>
                    <td>Nil</td>
                    <td>Nil</td>
                </tr>
            </table>
    
            <table class="netpay">
                <tr>
                    <th>Net Pay</th>
                    <td> ₹ ${salary.final_payment}</td>
                </tr>
                <tr>
                    <th>In Words</th>
                    <td>${salary_in_word}</td>
                </tr>
            </table>
            <br>
            <h3>Employer's Contribution (CTC)</h3>
            <table class="employer-contribution">
                <tr>
                    <th>Description</th>
                    <th>Amount Rupees</th>
                </tr>
                <tr>
                    <td>GROSS EARNING</td>
                    <td>${salary.final_payment}</td>
                </tr>
                <tr>
                    <td>EMPLOYER'S PROVIDENT FUND</td>
                    <td>Nil</td>
                </tr>
                <tr>
                    <td>PENSION FUND</td>
                    <td>Nil</td>
                </tr>
                <tr>
                    <td>PROVIDENT FUND</td>
                    <td>Nil</td>
                </tr>
                <tr>
                    <th>Total</th>
                    <th>${salary.final_payment}</th>
                </tr>
                <tr>
                    <th>Total CTC</th>
                    <th>Rupees 9,483.00</th>
                </tr>
                <tr>
                    <th>In Words</th>
                    <th>${salary_in_word}</th>
                </tr>
                <tr>
                    <th>TDS Deducted Upto Apr-2024</th>
                    <th>Rupees Nil</th>
                </tr>
            </table>
    
            <div class="signature">
                <p>This is Computer Generated Sheet, does not require Signature.</p>
                <p>SACHIN PALIWAL<br>Authorised Signatory</p>
            </div>
        </div>
    </body>
        </html>`;

      // Ensure the uploads folder exists
      const uploadsFolder = path.join(__dirname, '..', 'uploads');
      if (!fs.existsSync(uploadsFolder)) {
            fs.mkdirSync(uploadsFolder, { recursive: true });
      }
      
      // Define the output path for the PDF
      const fileName = `salary_slip_${employee_id}_${dateFormat(new Date(), "yyyy-mm")}.pdf`;
      const outputPath = path.join(uploadsFolder, fileName);

      // Generate and save the PDF
      await generatePDF(htmlContent, outputPath);

      return fileName;    
});

export { createSalarySlip };
