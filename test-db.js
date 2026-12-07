
import pool from "./db/pool.js";

async function testConn() {
    try {
        const result = await pool.query("SELECT * FROM pets");

        console.log("Database connected successfully");
        console.log(result.rows);

    } catch (error) {
        console.error("Database connection failed");
        console.error(error.message);

    } finally {
        await pool.end();
    }
}

testConn();
