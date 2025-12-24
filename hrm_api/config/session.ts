import session from "express-session"; import { Sequelize } from "sequelize";
import connectSessionSequelize from "connect-session-sequelize";
const SequelizeStore = connectSessionSequelize(session.Store);

const dbName: string = process.env.DATABASE_NAME as string;
const dbUser: string = process.env.DATABASE_USER as string;
const dbPassword: string = process.env.DATABASE_PASSWORD as string;

export const sequelize = new Sequelize(
      dbName,
      dbUser,
      dbPassword,
      {
            dialect: "mysql",
            host: "localhost",
            logging: false,
      }
);

const sessionStore = new SequelizeStore({
      db: sequelize,
      tableName: "sessions",
});

export const sessionConfig = session({
      secret: process.env.SESSION_SECRET || 'Avneeshkushwaha!@123$',
      resave: false,
      saveUninitialized: false,
      store: sessionStore,
      cookie: {
            maxAge: 24 * 60 * 60 * 1000, // 1 day
            httpOnly: true,
            secure: false, // https par true
      },
       
});

sequelize
      .authenticate()
      .then(() => {
            console.log("Database connected!");
            sessionStore.sync();
      })
      .catch((err) => console.error("DB Error:", err));
