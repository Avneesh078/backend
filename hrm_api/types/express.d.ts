declare namespace Express {
      export interface Request {
            files?: { [fieldname: string]: Multer.File[] };
            companyId?: number|any;
            user_id:number|any;
            params:any
            body:any
      }
}

