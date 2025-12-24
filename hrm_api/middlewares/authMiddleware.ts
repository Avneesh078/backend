// middlewares/authMiddleware.ts
import jwt from 'jsonwebtoken';
import asyncHandler from './asyncHandler.js';
import db from '../config/dbs.js';
import { AuthenticatedRequest, JwtPayload } from '../types/index.js';

const { Employee } = db;

// User must be authenticated
const protect = asyncHandler(async (req: AuthenticatedRequest, res, next) => {
  const token = req.header('Authorization');
  if (!token) {
    return res.status(401).json({ msg: 'Unauthorized access, Token not provided' });
  }

  const jwtToken = token.replace('Bearer ', '').trim();
  try {
    const decoded = jwt.verify(jwtToken, process.env.JWT_SECRET as string) as JwtPayload;
    const userData = await Employee.findByPk(decoded.id, {
      attributes: { exclude: ['password'] },
    });
    if (!userData) {
      return res.status(401).json({ msg: 'Unauthorized access, User not found' });
    }

    req.user = userData;
    req.token = jwtToken;
    req.id = userData.id;
    next();
    return res.status(200).json({ msg: 'Success' });
  } catch (error) {
    return res.status(401).json({ msg: 'Unauthorized access, Invalid token', error });
  }
});

// User must be an admin
const admin = (req: AuthenticatedRequest, res: any, next: any) => {
  if (req.user && (req.user.user_role === "admin" || req.user.user_role === "employee")) {
    next();
  } else {
    res.status(401);
    throw new Error('Not authorized as an admin');
  }
};

export { protect, admin };
