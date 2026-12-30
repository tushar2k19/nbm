#!/usr/bin/env node
/**
 * Add Capacity Building participant columns if this database does not have them yet.
 * Safe to run on every boot.
 */
import mysql from "mysql2/promise";

const connection = await mysql.createConnection({
  host: process.env.MYSQL_HOST || "127.0.0.1",
  port: Number(process.env.MYSQL_PORT || "3306"),
  user: process.env.MYSQL_USER || "nbm",
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE || "nbm_portal",
});

try {
  const [rows] = await connection.query(
    `SELECT COLUMN_NAME
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'monthly_entries'
       AND COLUMN_NAME IN ('total_males', 'total_females')`,
  );
  const present = new Set(rows.map((row) => String(row.COLUMN_NAME)));

  if (!present.has("total_males")) {
    await connection.query(
      "ALTER TABLE monthly_entries ADD COLUMN total_males INT NULL DEFAULT NULL AFTER total_capacity",
    );
    console.log("Added monthly_entries.total_males");
  }
  if (!present.has("total_females")) {
    await connection.query(
      "ALTER TABLE monthly_entries ADD COLUMN total_females INT NULL DEFAULT NULL AFTER total_males",
    );
    console.log("Added monthly_entries.total_females");
  }
  if (present.has("total_males") && present.has("total_females")) {
    console.log("Participant columns already present");
  }
} finally {
  await connection.end();
}
