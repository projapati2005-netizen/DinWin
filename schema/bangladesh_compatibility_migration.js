import "dotenv/config";
import connection from "../src/config/connectDB.js";

// Additive-only migration: no DROP, DELETE, TRUNCATE, or demo/payment inserts.
const hasColumn = async (db, table, column) => {
  const [rows] = await db.execute(
    "SELECT COUNT(*) AS total FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?",
    [table, column],
  );
  return Number(rows[0]?.total || 0) > 0;
};

const addColumnIfMissing = async (db, table, column, definition) => {
  if (!(await hasColumn(db, table, column))) {
    await db.execute("ALTER TABLE `" + table + "` ADD COLUMN `" + column + "` " + definition);
    console.log("Added " + table + "." + column);
  }
};

const migrate = async () => {
  const db = await connection;
  await db.execute(`CREATE TABLE IF NOT EXISTS claimed_rewards (
    id BIGINT NOT NULL AUTO_INCREMENT, phone VARCHAR(20) NOT NULL, reward_id INT NOT NULL DEFAULT 0,
    type VARCHAR(80) NOT NULL, amount DECIMAL(14,2) NOT NULL DEFAULT 0, status INT NOT NULL DEFAULT 0,
    time VARCHAR(30) NOT NULL, PRIMARY KEY (id), KEY idx_claimed_rewards_phone_time (phone, time)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await db.execute(`CREATE TABLE IF NOT EXISTS point_list (
    id BIGINT NOT NULL AUTO_INCREMENT, phone VARCHAR(20) NOT NULL, telegram VARCHAR(255) DEFAULT NULL,
    total1 DECIMAL(14,2) NOT NULL DEFAULT 0, total2 DECIMAL(14,2) NOT NULL DEFAULT 0,
    total3 DECIMAL(14,2) NOT NULL DEFAULT 0, total4 DECIMAL(14,2) NOT NULL DEFAULT 0,
    total5 DECIMAL(14,2) NOT NULL DEFAULT 0, total6 DECIMAL(14,2) NOT NULL DEFAULT 0,
    total7 DECIMAL(14,2) NOT NULL DEFAULT 0, PRIMARY KEY (id), KEY idx_point_list_phone (phone)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await db.execute(`CREATE TABLE IF NOT EXISTS user_bank (
    id BIGINT NOT NULL AUTO_INCREMENT, phone VARCHAR(20) NOT NULL, name_bank VARCHAR(100) NOT NULL,
    name_user VARCHAR(120) NOT NULL, stk VARCHAR(100) NOT NULL, email VARCHAR(190) DEFAULT NULL,
    sdt VARCHAR(20) DEFAULT NULL, tinh VARCHAR(100) NOT NULL, time VARCHAR(30) NOT NULL,
    PRIMARY KEY (id), KEY idx_user_bank_phone (phone), KEY idx_user_bank_tinh (tinh)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  for (const table of ["admin_ac", "recharge"]) {
    const [rows] = await db.execute(
      "SELECT COUNT(*) AS total FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?",
      [table],
    );
    if (Number(rows[0]?.total || 0) === 0) {
      console.warn("Skipped " + table + ": table does not exist.");
      continue;
    }
    if (table === "admin_ac") await addColumnIfMissing(db, table, "cskh", "VARCHAR(255) NULL");
    if (table === "recharge") {
      await addColumnIfMissing(db, table, "remaining_bet", "DECIMAL(14,2) NOT NULL DEFAULT 0");
      await addColumnIfMissing(db, table, "time_remaining_bet", "BIGINT NULL");
    }
  }
  // Bring partially existing tables up to the columns used by current controllers.
  const [pointRows] = await db.execute(
    "SELECT COUNT(*) AS total FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'point_list'",
  );
  if (Number(pointRows[0]?.total || 0) > 0) {
    await addColumnIfMissing(db, "point_list", "telegram", "VARCHAR(255) NULL");
    for (let index = 1; index <= 7; index += 1) {
      await addColumnIfMissing(db, "point_list", "total" + index, "DECIMAL(14,2) NOT NULL DEFAULT 0");
    }
  }

  const [bankRows] = await db.execute(
    "SELECT COUNT(*) AS total FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'user_bank'",
  );
  if (Number(bankRows[0]?.total || 0) > 0) {
    const bankColumns = [
      ["phone", "VARCHAR(20) NULL"],
      ["name_bank", "VARCHAR(100) NULL"],
      ["name_user", "VARCHAR(120) NULL"],
      ["stk", "VARCHAR(100) NULL"],
      ["email", "VARCHAR(190) NULL"],
      ["sdt", "VARCHAR(20) NULL"],
      ["tinh", "VARCHAR(100) NULL"],
      ["time", "VARCHAR(30) NULL"],
    ];
    for (const [column, definition] of bankColumns) {
      await addColumnIfMissing(db, "user_bank", column, definition);
    }
  }

  console.log("Bangladesh compatibility migration completed; existing records preserved.");
  await db.end();
};

migrate().catch(async (error) => {
  console.error("Bangladesh compatibility migration failed:", error.message);
  try { await connection.end(); } catch { /* Keep original error. */ }
  process.exitCode = 1;
});