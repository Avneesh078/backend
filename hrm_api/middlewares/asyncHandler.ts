// middlewares/asyncHandler.ts
import { Request, Response, NextFunction } from 'express';
import { AsyncHandler } from '../types/index.js';

const asyncHandler = (fn: AsyncHandler) => (req: Request, res: Response, next: NextFunction) => {
   Promise.resolve(fn(req, res, next)).catch(next);
}

export default asyncHandler;
