import { switchCompany } from '@/controllers/AuthController';
import { createCompany, companies, companyLogin, companyLogout, updateCompany, currentCompany, deleteCompany } from '@/controllers/CompanyController';
import { adminAuth } from '@/middlewares/adminAuth';
import { companyAuth } from '@/middlewares/companyAuth';
import express from 'express';
import { Router } from 'express';
const router: Router = express.Router();

router.get("/session",companyAuth, (req, res) => {
      res.json({ session: req.session });
});

router.post('/create', createCompany);
router.post('/update', updateCompany);
router.get('/current-company/:company_id', currentCompany);
router.get('/',companyAuth, companies);
router.post('/switch/:id',companyAuth, switchCompany);
router.delete('/:company_id/delete',companyAuth,deleteCompany);

router.post("/session-remove", companyLogout); 


export default router;