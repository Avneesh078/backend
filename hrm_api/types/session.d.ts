import "express-session";

declare module "express-session" {
  interface SessionData {
    company_id?: number|any
    company_name: string |any
    company_email?: string;
    address_type?: string;
    user_id?: number;
    company_address_id?:number;
    token?:string
    role:string|any;
  }
}
