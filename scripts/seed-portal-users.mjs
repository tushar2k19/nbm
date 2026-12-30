#!/usr/bin/env node
/**
 * Seed portal test users (schema + app DB user must already exist).
 * Uses MYSQL_HOST, MYSQL_PORT, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE.
 */

import { randomUUID, randomBytes, scryptSync } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, "..");

function readDotEnv(filePath) {
  try {
    const text = readFileSync(filePath, "utf8");
    const values = {};
    for (const line of text.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
      const index = trimmed.indexOf("=");
      const key = trimmed.slice(0, index).trim();
      let value = trimmed.slice(index + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      values[key] = value;
    }
    return values;
  } catch {
    return {};
  }
}

const dotEnv = readDotEnv(join(rootDir, ".env"));
const env = (key, fallback) => process.env[key] || dotEnv[key] || fallback;

const cfg = {
  host: env("MYSQL_HOST", env("MYSQLHOST", "127.0.0.1")),
  port: Number(env("MYSQL_PORT", env("MYSQLPORT", "3306"))),
  user: env("MYSQL_USER", env("MYSQLUSER", "nbm")),
  password: env("MYSQL_PASSWORD", env("MYSQLPASSWORD", "")),
  database: env("MYSQL_DATABASE", env("MYSQLDATABASE", "nbm_portal")),
};

const defaultSeedPassword = env("SEED_USER_PASSWORD", "");
if (!defaultSeedPassword) {
  throw new Error("SEED_USER_PASSWORD must be set in .env or environment before running seed-portal-users.mjs");
}

const TEST_USERS = [
  {
    email: "editor.test@nbm.gov.in",
    password: defaultSeedPassword,
    full_name: "Dr. Rajesh Kumar",
    mobile: "+91-9876543210",
    state_code: "BR",
    role: "state_editor",
  },
  {
    email: "reviewer.test@nbm.gov.in",
    password: defaultSeedPassword,
    full_name: "Prof. Meera Sharma",
    mobile: "+91-9876543211",
    state_code: "JK",
    role: "state_reviewer",
  },
  {
    email: "reviewer.bihar@nbm.gov.in",
    password: defaultSeedPassword,
    full_name: "Ms. Anjali Singh",
    mobile: "+91-9876543213",
    state_code: "BR",
    role: "state_reviewer",
  },
  {
    email: "editor.jk@nbm.gov.in",
    password: defaultSeedPassword,
    full_name: "Mr. Imran Dar",
    mobile: "+91-9876543214",
    state_code: "JK",
    role: "state_editor",
  },
  {
    email: "editor.bihar2@nbm.gov.in",
    password: defaultSeedPassword,
    full_name: "Mr. Amit Prasad",
    mobile: "+91-9876543215",
    state_code: "BR",
    role: "state_editor",
  },
  {
    email: "central.admin@nbm.gov.in",
    password: defaultSeedPassword,
    full_name: "Mr. Sanjay Verma",
    mobile: "+91-9876543212",
    state_code: null,
    role: "nbm_central",
  },
];

async function main() {
  const db = await mysql.createConnection({
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
    database: cfg.database,
  });

  for (const user of TEST_USERS) {
    const userId = randomUUID();
    const profileId = randomUUID();
    const email = user.email.toLowerCase();

    await db.query("DELETE FROM state_users WHERE email = ?", [email]);
    await db.query("DELETE FROM portal_users WHERE email = ?", [email]);

    await db.query("INSERT INTO portal_users (id, email, password_hash) VALUES (?, ?, ?)", [
      userId,
      email,
      hashPassword(user.password),
    ]);

    await db.query(
      `INSERT INTO state_users (id, user_id, full_name, email, mobile, state_code, role, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [profileId, userId, user.full_name, email, user.mobile, user.state_code, user.role],
    );

    console.log(`✓ ${user.role}: ${email}`);
  }

  await db.end();
}

main().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
