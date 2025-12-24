// controllers/MediaController.ts
import asyncHandler from "../middlewares/asyncHandler.js";
import path from "path";
import db from "../config/dbs.js";
import { Request, Response } from 'express';
import { ALLOWED_EXTENSIONS } from "@/middlewares/helper.js";
import { IDocument } from "@/models/Documents.js";

const { Documents } = db;


const uploadMedia = asyncHandler(async (req: Request, res: Response) => {
  try {
    const data:IDocument = req.body;
     
    const files = req.files;
    console.log('files',files)
    console.log('data',data)
    if (!files || Object.keys(files).length === 0) {
      return res.status(400).json({ msg: "No files were uploaded" });
    }

    const img_url = `${process.env.UPLOAD_URL}/employee`;

    for (let fileType in files) {
      const fileArray = Array.isArray(files[fileType]) ? files[fileType] : [files[fileType]];

      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        const uploadFile = await Documents.create({
          // type: file?.mimetype,
          file_url: `${img_url}/${file?.filename}`,
          file_name: file?.filename,
          description: data.description,
          document_type: data.document_type,
          document_number: data.document_number,
          user_id: data.user_id,
          belongs_to:req.session.user_id
        });

        if (uploadFile) {
          return res.status(200).json({
            msg: "Files uploaded successfully",
            item: {
              fileUrl: `${img_url}/${uploadFile.file_name}`,
              ref: uploadFile.ref,
              file_name: uploadFile.file_name,
              
            },
          });
        }
      }
    }
    return res.status(400).json({ msg: "Error in file upload" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ msg: "Internal server error" });
  }
});



export default uploadMedia;
