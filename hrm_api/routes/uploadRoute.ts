// routes/uploadRoute.ts
import path from 'path';
import express from 'express';
import { Router } from 'express';
import multer from 'multer';
import { fileURLToPath } from 'url';
import asyncHandler from '../middlewares/asyncHandler.js';
import db from '../config/dbs.js';
import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../types/index.js';

const { Attachment } = db;

const router: Router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
   destination: function (req, file, cb) {
      cb(null, path.join(__dirname, '..', 'uploads/employee'));
   },
   filename: function (req, file, cb) {
      cb(null, Date.now() + '-' + file.originalname);
   }
});

const upload = multer({
   storage: storage,
   limits: { fileSize: 1024 * 1024 * 5 } // 5MB file size limit
});

interface UploadData {
  ref?: string;
  type?: string;
  description?: string;
}

const fileUpload = asyncHandler(async (req:Request, res: Response) => {
   try {
      const data: UploadData = req.body;
      const files = req.files;

      if (!files || Object.keys(files).length === 0) {
         return res.status(400).json({ msg: "No files were uploaded" });
      }

      for (let fileType in files) {
         const fileArray = Array.isArray(files[fileType]) ? files[fileType] : [files[fileType]];
         
         for (let i = 0; i < fileArray.length; i++) {
            const file = fileArray[i];
            const uploadFile = await Attachment.create({
               ref: data.ref,
               type: data.type,
               file_name: file?.filename,
               description: data.description
            });

            if (uploadFile) {
               return res.status(200).json({
                   msg: "Files uploaded successfully",
                  });
            } else {
               return res.status(400).json({ msg: "Error in file upload" });
            }
         }
      }
    return res.status(200).json({msg: "Files uploaded successfully"});
   } catch (error) {
      console.log(error);
      return res.status(500).json({ msg: "Internal server error" });
   }
});

router.post('/', upload.fields([{ name: 'files' }]), fileUpload);

export default router;
