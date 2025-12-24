// middlewares/helper.ts
import CryptoJS from "crypto-js";

export const cleanNumber = (val: string | number): number | null => {
  if (typeof val === 'string') {
    val = val.replace(/,/g, '').trim();
  }
  return val === '' ? null : Number(val);
};

const secretKey: string = process.env.JWT_SECRET as string;

// Encrypt password
export const encryptPassword = (plainPassword: string): string => {
  return CryptoJS.AES.encrypt(plainPassword, secretKey).toString();
};

// Decrypt password
export const decryptPassword = (encryptedPassword: string): string => {
  const bytes = CryptoJS.AES.decrypt(encryptedPassword, secretKey);
  return bytes.toString(CryptoJS.enc.Utf8);
};

/**
 * Returns the start and end date of the given month.
 * @param monthStr - String in format "YYYY-MM-DD" (e.g. "2025-08-01")
 * @returns string like "01-Aug to 31-Aug"
 */
export function getMonthDateRange(monthStr: string): string {
  const date = new Date(monthStr);

  if (isNaN(date.getTime())) {
    throw new Error("Invalid date format. Expected YYYY-MM-DD");
  }

  const year = date.getFullYear();
  const month = date.getMonth();

  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0);

  const format = (d: Date): string => {
    const day = String(d.getDate()).padStart(2, "0");
    const monthNum = String(d.getMonth() + 1).padStart(2, "0");
    const yearNum = d.getFullYear();
    return `${day}/${monthNum}/${yearNum}`;
  };

  return `From ${format(start)} To ${format(end)}`;
}

/**
 * Returns the start and end date of the financial year for a given date
 * @param dateInput - A Date object or date string
 * @returns Object with startDate and endDate in YYYY-MM-DD format
 */
export function getFinancialYearDates(dateInput: Date | string): { startDate: string; endDate: string } {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) throw new Error("Invalid date");

  const year = date.getFullYear();
  const month = date.getMonth() + 1; // JS months are 0-indexed

  let startYear: number, endYear: number;

  if (month >= 4) {
    // April to December
    startYear = year;
    endYear = year + 1;
  } else {
    // January to March
    startYear = year - 1;
    endYear = year;
  }

  const startDate = `${startYear}-04-01`;
  const endDate = `${endYear}-03-31`;

  return { startDate, endDate };
}

export function getFinancialYearRange(monthStr: string): string {
  const date = new Date(monthStr);

  if (isNaN(date.getTime())) {
    throw new Error("Invalid date format. Expected YYYY-MM-DD");
  }

  const year = date.getFullYear();
  const month = date.getMonth(); // 0 = Jan, 3 = April

  // Determine financial year start
  const financialYearStartYear = month >= 3 ? year : year - 1; // FY starts in April
  const financialYearStart = `April/${financialYearStartYear}`;

  // Format the given month name
  const monthName = date.toLocaleString("en-US", { month: "long" });
  const financialYearEnd = `${monthName}/${year}`;

  return `From ${financialYearStart} To ${financialYearEnd}`;
}

export const ALLOWED_EXTENSIONS = [".png", ".jpg", ".jpeg", ".pdf", ".doc", ".docx"];