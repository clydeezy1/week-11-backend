
import pg from "pg";
import dotenv from "dotenv";
import fs from "node:fs";

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DB_CONN_STRING,
    ssl: {
        ca: fs.readFileSync(
            new URL("./supabase-ca.crt", import.meta.url),
            "utf8"
        ),
        rejectUnauthorized: true
    },
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000
});

export default pool;
