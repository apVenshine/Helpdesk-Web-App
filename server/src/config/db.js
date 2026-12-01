import pg from "pg";
import "dotenv/config";

pg.types.setTypeParser(1082, (v) => v); // keep DATE as 'YYYY-MM-DD'

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 3,
});
