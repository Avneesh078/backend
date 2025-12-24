import { Request, Response, NextFunction } from "express";
export const employeeAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.session.user_id || req.session.role !== "employee")
    return res.status(401).json({ msg: "Unauthorized" });
  next();
  return
};
