import "dotenv/config";
import mysql from "mysql2/promise";

const useSSL =
  process.env.DATABASE_SSL === "true" ||
  process.env.DB_SSL === "true" ||
  Boolean(
    process.env.DATABASE_HOST &&
      !process.env.DATABASE_HOST.includes("localhost")
  );

const connection = mysql.createPool({
  host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT) || 3306,
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  ssl: useSSL ? { rejectUnauthorized: false } : undefined,
});

export default connection;
