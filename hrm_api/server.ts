// server.ts
import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import bodyParser from 'body-parser';
import cors from 'cors';
import './cron/emailJob.js'; //cron job for email - import file 
import db from './config/dbs.js';
import { notFound, errorHandler } from './middlewares/errorMiddleware.js';
import userRoutes from './routes/userRoutes.js';
import salaryslipRoutes from './routes/salaryslipRoutes.js';
import uploadRoutes from './routes/uploadRoute.js';
import mediaRoutes from "./routes/mediaRoutes.js";
import salaryRoutes from "./routes/salaryRoutes.js";
import companyRoutes from "./routes/companyRoutes.js"
import { sessionConfig } from './config/session.js';
import session from 'express-session';
import { checkAuth } from './middlewares/checkAuth.js';
import { companyAuth } from './middlewares/companyAuth.js';
import authRoutes from './routes/authRoutes.js';

// Get __filename and __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Resolve path to wisehr directory
const rootDir = path.resolve(__dirname);

// Path to uploads directory
const uploadsDir = path.join(rootDir, 'uploads');

const port: string | number = process.env.PORT || 5000;
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(bodyParser.json());
app.use(express.static('public'));

const corsOption = {
   origin: "http://localhost:3000",
   methods: " GET, POST, PUT, DELETE",
   credentials: true,
}
app.use(cors(corsOption));
app.use(sessionConfig);
app.use('/uploads', express.static(uploadsDir));

app.use('/api/auth',authRoutes);

app.use('/api',checkAuth);

app.use('/api/upload',checkAuth, uploadRoutes);
app.use('/api/users',userRoutes ,checkAuth);
app.use('/api/salary-slip',checkAuth, salaryslipRoutes);
app.use('/api/media',checkAuth, mediaRoutes);
app.use('/api/salary',checkAuth, salaryRoutes);
app.use('/api/company',checkAuth,companyRoutes );
app.use('/api/loan',checkAuth,salaryRoutes );



app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
   if (err instanceof multer.MulterError) {
      res.status(400).json({ msg: err.message });
   } else if (err) {
      res.status(400).json({ msg: err.message });
   } else {
      next();
   }
});

//create table if not exist
// db.sequelize.sync();

app.use('/', express.static(path.join(rootDir, 'public')));

app.use(notFound);
app.use(errorHandler);

app.listen(port, () => console.log(`listening on port ${port}`));
