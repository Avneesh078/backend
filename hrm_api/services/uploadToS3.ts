// services/uploadToS3.ts
import { PutObjectCommand } from '@aws-sdk/client-s3';
import s3 from '../config/aws.js';
import fs from 'fs';

export const uploadFileToS3 = async (filePath: string, fileName: string, bucket: string): Promise<string> => {
  const fileStream = fs.createReadStream(filePath);

  const uploadParams = {
    Bucket: bucket,
    Key: fileName,
    Body: fileStream,
  };

  const command = new PutObjectCommand(uploadParams);
  await s3.send(command);
  return `https://${bucket}.s3.amazonaws.com/${fileName}`;
};
