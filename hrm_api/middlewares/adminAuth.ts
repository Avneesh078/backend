import { Request, Response, NextFunction } from "express";

export const adminAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.session.user_id || req.session.role !== "admin")
    return res.status(401).json({ msg: "Unauthorized" });

  req.companyId = req.session.company_id;
  next();
  return
};
