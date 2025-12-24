// utils/jwt.ts
import jwt from 'jsonwebtoken';
import { Response } from 'express';

const generateToken = (res: Response, userId: number): string => {
   const token = jwt.sign({ id: userId }, process.env.JWT_SECRET as string, { expiresIn: '1d' })

   res.cookie('jwt', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge:24 * 60 * 60 * 1000, // 1 day
   });

   return token;
}

export default generateToken;
