
import { Request, Response, NextFunction } from "express";

export const companyAuth = (req: Request, res: Response, next: NextFunction) => {
  const session = req.session;

  if (!session) {
    return res.status(401).json({ msg: "Session expired. Please login again." });
  }

  // Super admin → full access
  if (session.role === "super_admin") {
    return next();
  }

  // Admin / Employee → must have company selected
  if (
    (session.role === "admin" || session.role === "employee") &&
    session.company_id
  ) {
    return next();
  }

  return res.status(403).json({
    msg: "Unauthorized: Company context required",
  });
};
