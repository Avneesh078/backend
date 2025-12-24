
import asyncHandler from "../middlewares/asyncHandler.js";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { ToWords } from "to-words";
import dateFormat from "dateformat";
import db from "../config/dbs.js";
import { Request, Response } from 'express';
import { QueryTypes, Sequelize } from "sequelize";

const { Salary, Users, SalarySlip } = db;
import generatePDF from "../utils/gentatePdf.js";
import { transporter } from "../cron/emailJob.js";
import { getFinancialYearDates, getMonthDateRange, getFinancialYearRange } from "../middlewares/helper.js";

// __dirname replacement in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface CreateSalarySlipRequest {
  employee_ids: number[];
  send_email: boolean;
  month: string;
}

const createSalarySlip = asyncHandler(async (req: Request, res: Response) => {
  try {
    const { employee_ids, send_email, month }: { employee_ids: number[]; send_email?: boolean; month: string } = req.body;

    if (!Array.isArray(employee_ids) || employee_ids.length === 0) {
      return res.status(400).json({ msg: "employee_ids must be a non-empty array" });
    }
    const slipsToEmail: { email: string; name: string; slipUrl: string }[] = [];
    for (const user_id of employee_ids) {
      const user = await Users.findByPk(user_id);
      if (!user) continue;

      const salary = await Salary.findOne({ where: { user_id, salary_month: month } });
      if (!salary) continue;
      // Check if salary slip already exists
      let slip = await SalarySlip.findOne({ where: {user_id, month }});
      if (!slip) {
        const toWords = new ToWords();
        const salary_in_word = toWords.convert(salary?.net_pay, { currency: true });
        const date_of_joining = user?.date_of_joining ? dateFormat(new Date(user.date_of_joining), "dd-mm-yyyy"): "";

        const logoUrl = `${process.env.LOGO_URL}`;
        const salaryMonth = getFinancialYearRange(month);
        const monthDateRange = getMonthDateRange(month);
        const { startDate, endDate } = getFinancialYearDates(month);

        const data = await db.sequelize.query(
          `SELECT SUM(basic_pay) AS basic_salary, 
                  SUM(house_rent_allowance) AS hra,
                  SUM(basic_pay) + SUM(house_rent_allowance) AS gross
           FROM salary
           WHERE salary_month BETWEEN :startDate AND :endDate`,
          {
            replacements: { startDate, endDate },
            type: QueryTypes.SELECT,
          }
        );

        const htmlContent = `<!DOCTYPE html>
              <html lang="en">
            <head>
            <meta charset="UTF-8" /> 
            <title>Salary Slip</title> 
           <style>
             @page {
              size: A4;
              margin:20mm;
            }

    body {
      margin: 0;
      padding: 0;
      font-family: Arial, sans-serif;
      background-color: #f0f0f0;
    }

    .page-container {
      width: 210mm;
      min-height: 297mm;
      margin: 10mm auto;
      background-color: white;
      box-shadow: 0 0 5px rgba(0, 0, 0, 0.1);
      box-sizing: border-box;
      padding: 20mm;
    }

    @media print {
      body {
        background-color: white;
        zoom: 70%;
      }
      .page-container {
        margin: 0;
        box-shadow: none;
        border: none;
        padding: 0;
        width: 100%;
        min-height: auto;
      }
      table, th, td {
        border: 1px solid black;
        border-collapse: collapse;
      }
      table.nobord, table.nobord th, table.nobord td {
        border: none;
      }
    }
  </style>
</head>
<body>
  <div class="page-container"> 

    <!-- Header Section -->
    <table width="100%" cellspacing="0" cellpadding="5" class="nobord">
      <tr>
        <td align="center"><img src=${logoUrl} style="width: 200px;" /></td>
      </tr>
      <tr>
        <td align="center"><strong>BEGANTO SOFTWARE SOLUTIONS PRIVATE LIMITED</strong></td>
      </tr>
      <tr>
        <td align="center"><strong>503, CHOKHANI SQUARE, SECTOR 18 NOIDA-201301 UTTAR PRADESH</strong></td>
      </tr>
      <tr>
        <td align="center">Phone : <strong>0120-4366094</strong>&nbsp;&nbsp;&nbsp;&nbsp;e-Mail : <strong>sachin.paliwal@beganto.com</strong></td>
      </tr>
      <tr>
        <td align="center">PF No. : <strong>MRNOI2653235000</strong>&nbsp;&nbsp;&nbsp;&nbsp;PAN : <strong>AAKCB7352F</strong>&nbsp;&nbsp;&nbsp;&nbsp;TAN : <strong>MRTB06251A</strong></td>
      </tr>
      <tr>
        <td align="center"><strong>PAY SLIP For the Month of ${dateFormat(salary.salary_month, "dd-mm-yyyy")}</strong></td>
      </tr>
      <tr>
        <td align="center"><strong>${monthDateRange}</strong></td>
      </tr>
    </table>

    <br />

    <!-- Employee Details -->
    <table cellspacing="0" width="100%" cellpadding="5" border="1">
      <tr>
        <td>Employee Name</td>
        <td><strong>${user.first_name} ${user.last_name}</strong></td>
        <td>Employee Code</td>
        <td><strong>${user.employee_code}</strong></td>
      </tr>
      <tr>
        <td>Father's Name</td>
        <td><strong>${user.father_name}</strong></td>
        <td>DOJ</td>
        <td><strong>${date_of_joining}</strong></td>
      </tr>
      <tr>
        <td>PAN</td>
        <td><strong>${user.permanent_account_number}</strong></td>
        <td>Bank A/c No.</td>
        <td><strong>${user.bank_account_number}</strong></td>
      </tr>
      <tr>
        <td>PF A/c No</td>
        <td><strong>${user.pf_account_number}</strong></td>
        <td>Bank Name</td>
        <td><strong>${user.bank_name}</strong></td>
      </tr>
      <tr>
        <td>Pay Mode</td>
        <td><strong>TRANSFER</strong></td>
        <td>Gender</td>
        <td><strong>${user.gender}</strong></td>
      </tr>
      <tr>
        <td>E-Mail</td>
        <td><strong>${user.email}</strong></td>
        <td>UAN</td>
        <td><strong>${user.unified_account_number}</strong></td>
      </tr>
      <tr>
        <td>Mobile</td>
        <td><strong>${user.mobile}</strong></td>
        <td></td>
        <td></td>
      </tr>
      <tr>
        <td>Month Days</td>
        <td><strong>${salary.number_of_days}</strong></td>
        <td></td>
        <td></td>
      </tr>
    </table>

    <br />

    <!-- Earnings & Deductions -->
    <table cellspacing="0" width="100%" cellpadding="5" border="1">
      <tr>
        <td><strong>Earnings</strong></td>
        <td align="right"><strong>Scale Rupees</strong></td>
        <td align="right"><strong>Amount<br>Rupees</strong></td>
        <td><strong>Deductions</strong></td>
        <td align="right"><strong>Scale Rupees</strong></td>
        <td align="right"><strong>Amount<br>Rupees</strong></td>
      </tr>
      <tr>
        <td>BASIC SALARY</td>
        <td align="right">${salary.basic_pay}</td>
        <td align="right">${salary.basic_pay}</td>
        <td></td>
        <td align="right"></td>
        <td align="right"></td>
      </tr>
      <tr>
        <td>HRA</td>
        <td align="right">${salary.house_rent_allowance}</td>
        <td align="right">${salary.house_rent_allowance}</td>
        <td></td>
        <td align="right"></td>
        <td align="right"></td>
      </tr>
      <tr>
        <td>OTHER ALLOWANCE</td>
        <td align="right">N.A</td>
        <td align="right">N.A</td>
        <td></td>
        <td align="right"></td>
        <td align="right"></td>
      </tr>
      <tr>
        <td><strong>Total Earnings</strong></td>
        <td align="right"><strong>${salary.final_payment}</strong></td>
        <td align="right"><strong>${salary.final_payment}</strong></td>
        <td><strong>Total Deductions</strong></td>
        <td align="right"><strong>Nil</strong></td>
        <td align="right"><strong>Nil</strong></td>
      </tr>
      <tr>
        <td><strong>Net Pay<br>In Words</strong></td>
        <td colspan="5"><strong>Rupees ${salary.final_payment}<br>${salary_in_word}</strong></td>
      </tr>
      <tr><td colspan="6"></td></tr>
      <tr><td colspan="6"><strong>Employer's Contribution (CTC)</strong></td></tr>
      <tr>
        <td colspan="5">
          GROSS EARNING<br>EMPLOYER'S PROVIDENT FUND
        </td>
        <td align="right">
          ${salary.employer_pf}
        </td>
      </tr>
      <tr>
        <td colspan="5" align="right"><strong>Total </strong></td>
        <td align="right"><strong>${salary.final_payment}</strong></td>
      </tr>
      <tr>
        <td colspan="6"><strong>Total CTC : Rupees ${salary.final_payment}<br>In Words ${salary_in_word}</strong></td>
      </tr>
      <tr><td colspan="6"></td></tr>
      <tr><td colspan="6"><strong>Salary Paid ${salaryMonth}</strong></td></tr>
      <tr>
        <td colspan="2"><strong>Earnings</strong></td>
        <td align="center"><strong>Amount<br>Rupees</strong></td>
        <td colspan="2"><strong>Deductions</strong></td>
        <td align="right"><strong>Amount<br>Rupees</strong></td>
      </tr>
      <tr>
        <td colspan="2">BASIC SALARY</td>
        <td align="center">${(data as any)[0].basic_salary}</td>
        <td colspan="2"></td>
        <td align="right"></td>
      </tr>
      <tr>
        <td colspan="2">HRA</td>
        <td align="center">${(data as any)[0].hra}</td>
        <td colspan="2"></td>
        <td align="right"></td>
      </tr>
      <tr>
        <td colspan="2">OTHER ALLOWANCE</td>
        <td align="center">N.A</td>
        <td colspan="2"></td>
        <td align="right"></td>
      </tr>
      <tr>
        <td colspan="2"><strong>Gross Earnings</strong></td>
        <td align="center"><strong>${(data as any)[0].gross}</strong></td>
        <td colspan="2"><strong>Gross Deductions</strong></td>
        <td align="right"><strong>0.00</strong></td>
      </tr>
      <tr>
        <td><strong>Net Pay<br>In Words</strong></td>
        <td colspan="5"><strong>Rupees ${salary.final_payment}<br>${salary_in_word}</strong></td>
      </tr>
      <tr>
        <td colspan="6"><em>TDS Deducted Upto May/2023 : Rupees Nil</em><br><strong>This is Computer Generated Sheet, does not require Signature. </strong></td>
                      </tr>
                     <tr>
                       <td colspan="6" align="right">
                         <div style="width: 300px; text-align: center; float: right;">
                             <br><strong>SACHIN PALIWAL<br>Authorised Signatory</strong>
                         </div>
                       </td>
                     </tr>
                   </table>
                 </div>
               </body>
               </html>
              `;

        const uploadsFolder = path.join(__dirname, "..", "uploads/salary_slip");
        if (!fs.existsSync(uploadsFolder)) fs.mkdirSync(uploadsFolder, { recursive: true });

        const fileName = `salary_slip_${user_id}_${month}.pdf`;
        const outputPath = path.join(uploadsFolder, fileName);
        await generatePDF(htmlContent, outputPath);

        slip = await SalarySlip.create({
          user_id,
          month,
          slip_name: fileName,
          salary_slip_url: `${process.env.UPLOAD_URL}/salary_slip/${fileName}`,
        });

        await Salary.update(
          { salary_slip_generated: true },
          { where: { user_id, salary_month: month } }
        );
      }

      // Add to email queue if send_email = true
      if (send_email && slip) {
        slipsToEmail.push({
          email: user.email,
          name: user.first_name,
          slipUrl: slip.salary_slip_url,
        });
      }
    }

    //Send all emails in parallel (after loop)
    if (send_email && slipsToEmail.length > 0) {
      await sendSlipToEmail(slipsToEmail, month);
    }

    return res.status(201).json({
      msg: send_email
        ? "Salary slips processed and all emails sent successfully!"
        : "Salary slips processed successfully!",
    });
  } catch (error) {
    console.error("Error creating salary slips:", error);
    return res.status(500).json({ msg: "Internal server error" });
  }
});

//Helper — send all emails at once
const sendSlipToEmail = async (
  slips: { email: string; name: string; slipUrl: string }[],
  month: string
) => {
  const mailPromises = slips.map((user) =>
    transporter.sendMail({
      from: '"BEGANTO SOFTWARE SOLUTIONS" <smartboy078@gmail.com>',
      to: user.email,
      subject: `Salary Slip - ${month}`,
      text: `Hello ${user.name},\n\nHere is your salary slip for ${month}.\n\nRegards,\nBEGANTO SOFTWARE SOLUTIONS`,
      attachments: user.slipUrl ? [{ path: user.slipUrl }] : [],
    })
  );

  await Promise.allSettled(mailPromises);
  console.log(`Sent ${slips.length} salary slip emails`);
};

export { createSalarySlip };
