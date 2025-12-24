// import { NextFunction } from "express";

// export const allowRoles = (req:Request,res:Response,...roles: string[]) => {
//   return (req: Request, res: Response, next: NextFunction) => {
//     if (!roles.includes(req.session?.role)) {
//       return res.status(403).json({ msg: "Access denied" });
//     }
//     next();
//   };
// };
