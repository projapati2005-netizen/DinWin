const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'gateway01.ap-northeast-1.prod.aws.tidbcloud.com',
  port: Number(process.env.DB_PORT || 4000),
  user: process.env.DB_USER || 'VhzEfEFuQdwhHAr.root',
  password: process.env.DB_PASSWORD || 'UJe0hnAfs190krg2',
  database: process.env.DB_NAME || 'sys',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true,
  },
});

(async () => {
  try {
    const conn = await pool.getConnection();
    console.log('TiDB Cloud MySQL connected successfully');
    conn.release();
  } catch (err) {
    console.error('Database connection failed:', err.message);
  }
})();

module.exports = pool;
