import "dotenv/config";
import mysql from "mysql2/promise";

const host = process.env.DATABASE_HOST || process.env.DB_HOST;
const port = Number(process.env.DATABASE_PORT || process.env.DB_PORT) || 3306;
const user = process.env.DATABASE_USER || process.env.DB_USER;
const password = process.env.DATABASE_PASSWORD || process.env.DB_PASSWORD;
const database = process.env.DATABASE_NAME || process.env.DB_NAME;

const useSSL =
  process.env.DATABASE_SSL === "true" ||
  process.env.DB_SSL === "true" ||
  Boolean(host && !host.includes("localhost"));

const connection = mysql.createPool({
  host,
  port,
  user,
  password,
  database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 20000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  ssl: useSSL ? { rejectUnauthorized: false } : undefined,
});

export default connection;
