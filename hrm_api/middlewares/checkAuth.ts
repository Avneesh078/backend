import { Request, Response, NextFunction } from "express";

export const checkAuth = (req: Request, res: Response, next: NextFunction) => {
  /**
   * Allow SUPER ADMIN without session
   *    (example: JWT / API key / hardcoded login)
   */
  if (req.session?.role === "super_admin") {
    return next();
  }

  /**
   * Normal users must have session
   */
  if (!req.session.user_id) {
    return res.status(401).json({
      msg: "Session expired. Please login again.",
    });
  }

  /**
   *  Admin & Employee must have company context
   */
  if (!req.session.company_id) {
    return res.status(400).json({
      msg: "Company context missing",
    });
  }

  return next();
};
