import mysql from "mysql2/promise";

const requiredDatabaseEnv = ["DB_HOST", "DB_NAME", "DB_USER", "DB_PASSWORD"];
const missingDatabaseEnv = requiredDatabaseEnv.filter(
  (key) => !process.env[key],
);

if (missingDatabaseEnv.length > 0) {
  throw new Error(
    `Missing required database environment variables: ${missingDatabaseEnv.join(", ")}`,
  );
}

const ssl =
  String(process.env.DB_SSL || "false").toLowerCase() === "true"
    ? undefined
    : {
        minVersion: "TLSv1.2",
        rejectUnauthorized: true,
      };

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ...(ssl ? { ssl } : {}),
});

export default pool;
