// middlewares/errorMiddleware.ts
import { Request, Response, NextFunction } from 'express';
import { CustomError } from '../types/index.js';

const notFound = (req: Request, res: Response, next: NextFunction) => {
   const error = new Error(`Not Found: ${req.originalUrl}`) as CustomError;
   res.status(404);
   next(error);
}

const errorHandler = (err: CustomError, req: Request, res: Response, next: NextFunction) => {
   let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
   let message = err.message;

   if(err.name === 'CastError' && (err as any).kind === 'ObjectId'){
      statusCode = 404;
      message = "Resource not found";
   }

   res.status(statusCode).json({
      message,
      stack: process.env.NODE_ENV === 'production' ? null : err.stack
   })
}

export {
   notFound,
   errorHandler
}
