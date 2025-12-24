import express from "express";
import { fileURLToPath } from "url";
import uploadMedia from "../controllers/MediaController.js";
import path from "path";
import multer from "multer";
import fs from "fs";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Ensure uploads and subfolder exist dynamically
const uploadsFolder = path.join(__dirname, "..", "uploads");
const salaryExcelFolder = path.join(uploadsFolder, "salary_excel");

// Create both folders if not exist
[uploadsFolder, salaryExcelFolder].forEach((folderPath) => {
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, salaryExcelFolder);
  },
  filename: (req, file, cb) => {
    const uniqueName = `salary_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

export const upload = multer({
  storage,
  fileFilter: (req, file, cb: multer.FileFilterCallback) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== ".xlsx" && ext !== ".xls") {
      return cb(new Error("Only Excel files (.xls, .xlsx) are allowed"));
    }
    cb(null, true);
  },
});

export default router;
