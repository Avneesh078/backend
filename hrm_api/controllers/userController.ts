// controllers/userController.ts
import asyncHandler from "../middlewares/asyncHandler.js";
import generateToken from "../utils/jwt.js";
import db from "../config/dbs.js";
import { Model, Op, where } from "sequelize";
import crypto from "crypto";
import {
   AuthenticatedRequest,
   ApiResponse,
   PaginationQuery,
   RegisterRequest,
   UpdateUserRequest,
   ResetPasswordRequest,
   LoginRequest
} from "../types/index.js";
import {
   personal_infoSchema,
   emergency_contactSchema,
   addressSchema,
   documentSchema,
   educationSchema,
   bank_detailsSchema,
   work_experienceSchema,
   familySchema,

} from "../validators/userValidator.js";
import { IUserAddress } from "@/models/UserAddress.js";
import { IDocument } from "@/models/Documents.js";
import { IUserBankDetail } from "@/models/UserBankDetails.js";
import { IUserExperienceDetail } from "@/models/UserExperienceDetails.js";
import Joi from "joi";
import { IUserEducationDetail } from "@/models/UserEducationDetails.js";
import { IUser } from "@/models/Users.js";
import { IUserEmergencyContact } from "@/models/UserEmergencyContacts.js";
import { IFamily } from "@/models/Family.js";
import bcrypt from "bcryptjs";


export interface RequestUser {
   personal_info: IUser
   emergency_contact: IUserEmergencyContact[],
   address: IUserAddress[],
   document: Document[],
   education: IUserEducationDetail[],
   bank_details: IUserBankDetail[],
   work_experience: IUserExperienceDetail[],
   family: IFamily,
};

const Form_Tab_Value = ["personal_info", "emergency_contact", "address", "document", "education", "bank_details", "work_experience", "family"]

// console.log(Form_Tab_Value)
const {
   Employee,
   Users,
   SalaryDetails,
   LeavingReasons,
   Designation,
   UserRole,
   SalarySlip,
   Salary,
   UserEducationDetails,
   UserBankDetails,
   UserExperienceDetails,
   UserAddress,
   Documents,
   Family,
   FamilyMember,
   UserDesignation,
   UserEmergencyContacts,
} = db;


const resetPassword = asyncHandler(async (req: AuthenticatedRequest, res) => {
   const transaction = await db.sequelize.transaction();

   try {
      const { id } = req.params;
      const { password }: ResetPasswordRequest = req.body;

      if (!id) {
         await transaction.rollback();
         return res.status(400).json({ msg: "User id is required!" });
      }

      if (!password) {
         await transaction.rollback();
         return res.status(400).json({ msg: "Password is required!" });
      }

      const user = await Users.findByPk(id, { transaction });

      if (!user) {
         await transaction.rollback();
         return res.status(404).json({ msg: "User not found!" });
      }

      const isSamePassword = await bcrypt.compare(password, user.password);

      if (isSamePassword) {
         await transaction.rollback();
         return res.status(400).json({ msg: "New password must be different from old password!" });
      }

      await user.update(
         { password: password },
         { transaction }
      );

      await transaction.commit();

      return res.status(200).json({msg: "Password updated successfully"});

   } catch (error) {
      await transaction.rollback();
      console.error(error);
      return res.status(500).json({msg: "Internal server error"});
   }
});


const register = asyncHandler(async (req, res) => {
   const transaction = await db.sequelize.transaction();
   const company_id = req.session.company_id;

   try {
      const {
         personal_info,
         emergency_contacts = [],
         address = [],
         document = [],
         education = [],
         bank_details = [],
         work_experience = [],
         family
      } = req.body;
      console.log(req.body);


    const existing = await Users.findOne({ where: { email:personal_info.email } });

    if (existing) {
      return res.status(400).json({ msg: "Email already exists" });
    }

      const { error: personalErr, value: personalData } = personal_infoSchema.validate(personal_info);
      if (personalErr) {
         await transaction.rollback();
         return res.status(400).json({ msg: personalErr.details[0]?.message });
      }

      const user = await Users.create(
         { ...personalData, company_id, company_address_id: req.session.company_address_id },
         { transaction }
      );

      if (!user) {
         await transaction.rollback();
         return res.status(400).json({ msg: "User creation failed" });
      }

      const userId = user.id;

      await UserDesignation.create(
         {
            user_id: userId,
            designation_id: personal_info.current_designation_id,
            effective_date: new Date(),
            is_current: true
         },
         { transaction }
      );

      if (emergency_contacts.length > 0) {
         const { error, value } = Joi.array().items(emergency_contactSchema).validate(emergency_contacts);
         if (error) {
            await transaction.rollback();
            return res.status(400).json({ msg: error.details[0]?.message });
         }

         await UserEmergencyContacts.bulkCreate(
            value.map((x) => ({ ...x, user_id: userId })),
            { transaction }
         );
      }

      if (address.length > 0) {
         const { error, value } = Joi.array().items(addressSchema).validate(address);
         if (error) {
            await transaction.rollback();
            return res.status(400).json({ msg: error.details[0]?.message });
         }

         await UserAddress.bulkCreate(
            value.map((x) => ({ ...x, user_id: userId })),
            { transaction }
         );
      }

      if (document.length > 0) {
         const { error, value } = Joi.array().items(documentSchema).validate(document);
         if (error) {
            await transaction.rollback();
            return res.status(400).json({ msg: error.details[0]?.message });
         }
         const uploaded_by = req.session.user_id;
         const belongs_to = 'user_document'
         await Documents.bulkCreate(
            value.map((x) => ({ ...x, user_id: userId, belongs_to,uploaded_by })),
            { transaction }
         );
      }

      if (education.length > 0) {
         const { error, value } = Joi.array().items(educationSchema).validate(education);

         if (error) {
            await transaction.rollback();
            return res.status(400).json({ msg: error.details[0]?.message });
         }

         await UserEducationDetails.bulkCreate(
            value.map((x) => ({ ...x, user_id: userId })),
            { transaction }
         );
      }

      if (bank_details.length > 0) {
         const { error, value } = Joi.array().items(bank_detailsSchema).validate(bank_details);
         if (error) {
            await transaction.rollback();
            return res.status(400).json({ msg: error.details[0]?.message });
         }

         await UserBankDetails.bulkCreate(
            value.map((x) => ({ ...x, user_id: userId })),
            { transaction }
         );
      }

      if (work_experience.length > 0) {
         const { error, value } = Joi.array().items(work_experienceSchema).validate(work_experience);
         if (error) {
            await transaction.rollback();
            return res.status(400).json({ msg: error.details[0]?.message });
         }

         await UserExperienceDetails.bulkCreate(
            value.map((x) => ({ ...x, user_id: userId })),
            { transaction }
         );
      }

      if (family) {
         const { father_name, mother_name, spouse_name, brothers = [], sisters = [] } = family;

         const userFamily = await Family.create(
            {
               user_id: user.id,
               father_name,
               mother_name,
               spouse_name
            },
            { transaction }
         );

         if (Array.isArray(brothers)) {
            for (const b of brothers) {
               await FamilyMember.create(
                  {
                     family_id: userFamily.id,
                     type: "brother",
                     name: b.name
                  },
                  { transaction }
               );
            }
         }

         if (Array.isArray(sisters)) {
            for (const s of sisters) {
               await FamilyMember.create(
                  {
                     family_id: userFamily.id,
                     type: "sister",
                     name: s.name
                  },
                  { transaction }
               );
            }
         }
      }

      await transaction.commit();
      return res.status(201).json({
         msg: "User Registered Successfully",
         user_id: userId,
      });

   } catch (error: any) {
      await transaction.rollback();
      console.error("Registration error:", error);
      return res.status(500).json({
         msg: "Internal server error",
         error: error?.message,
      });
   }
});

/*=============================================== helper function for update array record ===============================================*/
async function updateArrayRecords({ Model, Ids, newDataArray, transaction, user_id }: any) {
   const existingIds = Ids.map((x: any) => x.id);       // existing records in DB
   const newIds = newDataArray.map((x: any) => x.id);   // ids from the request body
   for (const item of newDataArray) {
      if (item.id) {
         await Model.update(item, {
            where: { id: item.id },
            transaction
         });
      } else {
         await Model.create({ ...item,user_id}, { transaction });
      }
   }

   // DELETE records not included in new request
   const idsToDelete = existingIds.filter((id: any) => !newIds.includes(id));

   if (idsToDelete.length > 0) {
      await Model.destroy({
         where: { id: idsToDelete },
         transaction
      });
   }
}

const update = asyncHandler(async (req: any, res: any) => {
   const transaction = await db.sequelize.transaction();
   try {

      const user_id = req.params.id;

      const {
         personal_info = {},
         emergency_contacts = [],
         address = [],
         document = [],
         education = [],
         bank_details = [],
         work_experience = [],
         family = []
      } = req.body;

      // const existing = await Users.findOne({ where: { email: personal_info.email } });

      // if (existing) {
      //    return res.status(400).json({ msg: "Email already exists" });
      // }

/*==================================== update personal_info===================================*/

      const { error: personalErr, value: personalData } = personal_infoSchema.validate(personal_info);

      if (personalErr) {
         await transaction.rollback();
         return res.status(400).json({
            msg: personalErr.details?.[0]?.message || "Validation error",
         });
      }
      await Users.update(personalData, {
         where: { id: user_id },
         transaction
      });

      const userId = user_id;
      const designation = await UserDesignation.findOne({
         where: { user_id: userId }
      });

      if (designation) {
         await UserDesignation.update(
            {
               designation_id: personal_info?.current_designation_id,
               effective_date: new Date(),
               is_current: true,
            },
            {
               where: { user_id: userId },
               transaction,
            }
         );
      } else {
         await UserDesignation.create(
            {
               user_id: userId,
               designation_id: personal_info?.current_designation_id,
               effective_date: new Date(),
               is_current: true,
            },
            { transaction }
         );
      }

      /*==================================== update emergency_contact===================================*/
      if (emergency_contacts) {
         const { error, value } = Joi.array().items(emergency_contactSchema).validate(emergency_contacts, { abortEarly: false });
         if (error) {
            await transaction.rollback();
            return res.status(400).json({ msg: error.details[0]?.message });
         }
         const Ids = await UserEmergencyContacts.findAll({ where: { user_id } });
         console.log('fwd',Ids.id);
         await updateArrayRecords({
            Model: UserEmergencyContacts,
            Ids: Ids,
            newDataArray: value,
            transaction,
            user_id
         });
      }
      /*==================================== update address===================================*/
      if (address) {
         const { error, value } = Joi.array().items(addressSchema).validate(address, { abortEarly: false });

         if (error) {
            await transaction.rollback();
            return res.status(400).json({ msg: error.details[0]?.message });
         }

         const Ids = await UserAddress.findAll({ where: { user_id } });

         await updateArrayRecords({
            Model: UserAddress,
            Ids: Ids,
            newDataArray: value,
            transaction,
            user_id
         });
      }
      /*==================================== update document===================================*/
      if (document) {
         const { error, value } = Joi.array()
            .items(documentSchema)
            .validate(document, { abortEarly: false });

         if (error) {
            await transaction.rollback();
            return res.status(400).json({ msg: error.details[0]?.message });
         }

         const uploaded_by = req.session.user_id;
         const belongs_to = "user_document";

         const existingDocs = await Documents.findAll({ where: { user_id }});
         const existingIds = existingDocs.map((x: any) => x.id);

         const newIds = value.map((x: any) => x.id);

         for (const item of value) {
            if (item.id) {
               await Documents.update(
                  {
                     ...item,
                     uploaded_by,
                     belongs_to,
                     user_id,
                  },
                  {
                     where: { id: item.id, user_id },
                     transaction,
                  }
               );
            } else {
               // CREATE
               await Documents.create(
                  {
                     ...item,
                     uploaded_by,
                     belongs_to,
                     user_id,
                  },
                  { transaction }
               );
            }
         }

         // DELETE items removed on frontend
         const idsToDelete = existingIds.filter((id: any) => !newIds.includes(id));

         if (idsToDelete.length > 0) {
            await Documents.destroy({
               where: { id: idsToDelete },
               transaction,
            });
         }
      }

      /*==================================== update education===================================*/
      if (education) {
         const { error, value } = Joi.array().items(educationSchema).validate(education, { abortEarly: false });

         if (error) {
            await transaction.rollback();
            return res.status(400).json({ msg: error.details[0]?.message });
         }

         const Ids = await UserEducationDetails.findAll({ where: { user_id } });

         await updateArrayRecords({
            Model: UserEducationDetails,
            Ids: Ids,
            newDataArray: value,
            transaction,
            user_id
         });
      }
      /*==================================== update bank_details===================================*/
      if (bank_details) {
         const { error, value } = Joi.array().items(bank_detailsSchema).validate(bank_details, { abortEarly: false });

         if (error) {
            await transaction.rollback();
            return res.status(400).json({ msg: error.details[0]?.message });
         }

         const Ids = await UserBankDetails.findAll({ where: { user_id } });

         await updateArrayRecords({
            Model: UserBankDetails,
            Ids: Ids,
            newDataArray: value,
            transaction,
            user_id
         });
      }
      /*==================================== update work_experience===================================*/
      if (work_experience) {
         const { error, value } = Joi.array().items(work_experienceSchema).validate(work_experience, { abortEarly: false });

         if (error) {
            await transaction.rollback();
            return res.status(400).json({ msg: error.details[0]?.message });
         }

         const Ids = await UserExperienceDetails.findAll({ where: { user_id } });

         await updateArrayRecords({
            Model: UserExperienceDetails,
            Ids: Ids,
            newDataArray: value,
            transaction,
            user_id
         });
      }
      /*==================================== update family===================================*/
      if (family.id) {
         const { error, value } = familySchema.validate(family, { abortEarly: false });
         if (error) {
            await transaction.rollback();
            return res.status(400).json({ msg: error.details[0]?.message });
         }

         const { father_name, mother_name, spouse_name, brothers, sisters } = value;

         let existingFamily = await Family.findOne({
            where: { user_id },
            transaction
         });
            await Family.update(
               {
                  father_name,
                  mother_name,
                  spouse_name
               },
               {
                  where: { id: existingFamily.id },
                  transaction
               }
            );
         
         
         const family_id = existingFamily.id;

         const membersPayload = [
            ...brothers.map((b: any) => ({ ...b,family_id })),
            ...sisters.map((s: any) => ({ ...s, family_id })),
         ];

         const existingMembers = await FamilyMember.findAll({
            where: { family_id },
            transaction
         });

         await updateArrayRecords({
            Model: FamilyMember,
            Ids: existingMembers,
            newDataArray: membersPayload,
            transaction,
            user_id: null
         });
      }
      await transaction.commit();

      return res.status(200).json({ msg: "User updated successfully"});

   } catch (error) {
      await transaction.rollback();
      console.log("UPDATE ERROR:", error);
      return res.status(500).json({
         status: "error",
         message: "Something went wrong",
         error
      });
   }
});




const s = asyncHandler(async (req: AuthenticatedRequest, res, next) => {
   const transaction = await db.sequelize.transaction();
   try {
      const { id } = req.params;
      const data: UpdateUserRequest = req.body;
      console.log(data)

      const { error, value } = personal_infoSchema.validate(data, { abortEarly: false });
      if (error) {
         return res.status(400).json({ msg: error.details?.[0]?.message || "Validation error" });
      }

      const user = await Employee.findByPk(id);
      if (!user) {
         return res.status(404).json({ msg: "User not found" });
      }

      await user.update(value, { transaction });

      await transaction.commit();

      return res.status(200).json({
         msg: "User updated successfully",
      });
   } catch (error) {
      await transaction.rollback();
      console.error(error);
      return res.status(500).json({ msg: "Internal server error", error });
   }
});

const deleteUser = asyncHandler(async (req: AuthenticatedRequest, res, next) => {
   const transaction = await db.sequelize.transaction();
   try {
      const { id } = req.params;

      // Find the user
      const user = await Employee.findByPk(id, { transaction });
      if (!user) {
         return res.status(404).json({ msg: "User not found" });
      }

      // Delete related salary details
      await SalaryDetails.destroy({
         where: { employee_id: id },
         transaction,
      });

      // Delete related salary records
      await Salary.destroy({
         where: { employee_id: id },
         transaction,
      });

      // Delete related salary slips
      await SalarySlip.destroy({
         where: { employee_id: id },
         transaction,
      });

      // Finally, delete user
      await user.destroy({ transaction });

      await transaction.commit();

      return res.status(200).json({ msg: "User deleted successfully" });
   } catch (error) {
      await transaction.rollback();
      console.error(error);
      return res.status(500).json({ msg: "Internal server error", error });
   }
});

//////////////////// get user ///////////////////////////////

const getUser = asyncHandler(async (req: AuthenticatedRequest, res, next) => {
   try {
      const id = req.params.id;
      const companyId = req.session.company_id;

      const user = await Users.findOne({
         where: {
            id: id,
            company_id: companyId
         }
      });

      if (!user) {
         return res.status(404).json({ msg: "User not found or not in this company" });
      }

      return res.status(200).json(user);

   } catch (error) {
      console.error(error);
      return res.status(500).json({ msg: "Internal server error" });
   }
});


/////////login user
const loginUser = asyncHandler(async (req: AuthenticatedRequest, res, next) => {
   const { email, password }: LoginRequest = req.body;
   const user = await Users.findOne({ where: { email } });

   if (user && await user.matchPassword(password)) {
      if (user.user_role !== "admin" || user.user_role !== "employee") {
         return res.status(403).json({ msg: "Not authorized" });
      }
      const token = await generateToken(res, user.id);
      req.session.token = token
      req.session.company_id = user.company_id


      return res.status(200).json({
         msg: "User Login Successfully",
         data: {
            token: token,
            role: user.user_role,
            id: user.id,
            name: `${user.first_name} ${user.last_name}`,
            email: user.email,
            image: user.image_url
         }
      });
   } else {
      res.status(400);
      throw new Error('Invalid user data');
   }
});

const logoutUser = asyncHandler(async (req: AuthenticatedRequest, res, next) => {
   res.cookie('jwt', '', {
      httpOnly: true,
      maxAge: 0
   })
   res.status(200).json({ message: 'Logged out successfully' })
});

const getAllUsers = asyncHandler(async (req: AuthenticatedRequest, res) => {
  try {
    let { page, limit, orderBy, email }: PaginationQuery = req.query;

    const { role, company_id, user_id } = req.session;

    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    const offset = (pageNum - 1) * limitNum;

    /* ---------------- ordering ---------------- */
    let order: any[] = [["id", "DESC"]];
    if (orderBy) {
      const [field, direction] = orderBy.split(":");
      if (field && direction) {
        order = [[field, direction.toUpperCase()]];
      }
    }

    /* ---------------- where condition ---------------- */
    const where: any = {
      user_role: { [Op.ne]: "super_admin" }, // never return super admins
      company_id: company_id,
    };

    // ROLE BASED FILTERING
    if (role === "employee") {
      where.id = user_id; // only self
    } 
    else if (role === "admin") {
      where.company_id = company_id; // only own company
      where.user_role = { [Op.ne]: "admin" };
    }
    // super_admin → no company filter (see all)

    if (email) {
      where.email = { [Op.like]: `%${email}%` };
    }

    /* ---------------- query ---------------- */
    const { rows: users, count } = await Users.findAndCountAll({
      where,
      order,
      limit: limitNum,
      offset,
      attributes: [
        "id",
        "first_name",
        "last_name",
        "email",
        "user_role",
        "current_designation_id",
        "company_id",
        "company_address_id",
      ],
    });

   //  if(role==='em')
    return res.status(200).json({
      users,
      totalCount: count,
      page: pageNum,
      totalPages: Math.ceil(count / limitNum),
    });

  } catch (error) {
    console.error("Error fetching users:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});



// fetch current logedIn user 
const curr_user = asyncHandler(async (req: AuthenticatedRequest, res) => {
   try {
      let id: number | any;


      if (req.session.role !== "employee") {
         id = Number(req.params.id);
      } else {
         id = req.session.user_id;
      }

      const company_id = req.session.company_id;

      if (!id || !company_id) {
         return res.status(401).json({ msg: "Unauthorized" });
      }

      const user = await Users.findOne({
         where: { id, company_id },
         attributes: { exclude: ["createdAt", "updatedAt"] },

         include: [
            {
               model: UserExperienceDetails,
               as: "work_experience",
               required: false,   // ⬅️ prevents query failure if empty
               attributes: { exclude: ["createdAt", "updatedAt"] },
            },
            {
               model: Documents,
               as: "documents",
               required: false,
               attributes: { exclude: ["createdAt", "updatedAt"] },
            },
            {
               model: UserAddress,
               as: "address",
               required: false,
               attributes: { exclude: ["createdAt", "updatedAt"] },
            },
            {
               model: UserBankDetails,
               as: "bank_details",
               required: false,
               attributes: { exclude: ["createdAt", "updatedAt"] },
            },
            {
               model: UserDesignation,
               as: "designation",
               required: false,
               attributes: { exclude: ["createdAt", "updatedAt"] },
            },
            {
               model: UserEducationDetails,
               as: "education",
               required: false,
               attributes: { exclude: ["createdAt", "updatedAt"] },
            },
            {
               model: UserEmergencyContacts,
               as: "emergency_contacts",
               required: false,
               attributes: { exclude: ["createdAt", "updatedAt"] },
            },
            {
               model: Family,
               as: "family",
               required: false,
               attributes: { exclude: ["createdAt", "updatedAt"] },
               include: [
                  {
                     // where:{famili},
                     model: FamilyMember,
                     as: "member",
                     required: false,
                     attributes: { exclude: ["createdAt", "updatedAt"] },
                  },
               ]
            },
            {
               model: Documents,
               as: "documents",
               required: false,
               attributes:[ "id","document_type","document_number","file_name","file_url","description",],
               where:{user_id:id}
            },

         ],
      });

      if (!user) {
         return res.status(404).json({ msg: "User not found" });
      }

      return res.status(200).json({ data: user });
   } catch (error) {
      console.error("curr_user error:", error);
      return res.status(500).json({
         error: "Internal server error",
         details: (error as Error).message,
      });
   }
});



const getConfig = asyncHandler(async (req: AuthenticatedRequest, res, next) => {
   try {
      const config = await LeavingReasons.findAll();
      const hr_designation = await Designation.findAll();
      const hr_user_role = await UserRole.findAll();

      // send structured JSON response
      return res.status(200).json({
         config,
         hr_designation,
         hr_user_role,
      });
   } catch (error) {
      console.error("Error fetching config:", error);
      return res.status(500).json({ msg: "Internal server error", error });
   }
});

export {
   loginUser,
   logoutUser,
   update,
   getUser,
   getAllUsers,
   deleteUser,
   curr_user,
   getConfig,
   resetPassword,
   register
};



