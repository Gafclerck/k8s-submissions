const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.PGHOST || "postgres-svc",
  port: Number(process.env.PGPORT) || 5432,
  database: process.env.PGDATABASE || "pingpong",
  user: process.env.PGUSER || "pingpong",
  password: process.env.PGPASSWORD,
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error);
});

module.exports = {
  pool,
};
