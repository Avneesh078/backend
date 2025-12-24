// routes/mediaRoutes.ts
import express from 'express';
import { Router } from 'express';
import { fileURLToPath } from 'url';
import uploadMedia from '../controllers/MediaController.js';
import path from 'path';
import multer from 'multer';
import fs from 'fs'

const router: Router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsFolder = path.join(__dirname, "..", "uploads");
const employeeFolder = path.join(uploadsFolder, "employee");

[uploadsFolder, employeeFolder].forEach((folderPath) => {
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, employeeFolder);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});


const upload = multer({
   storage: storage,
   limits: { fileSize: 1024 * 1024 * 5 } // 5MB file size limit
});

router.post('/upload', upload.fields([{ name: "files" }]), uploadMedia);

export default router;
