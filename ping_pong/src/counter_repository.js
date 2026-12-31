const { pool } = require("./db");

async function initCounterTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ping_pong_counter (
      id INTEGER PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 0
    )
  `);
}

async function incrementCounter() {
  const result = await pool.query(`
    INSERT INTO ping_pong_counter (id, count)
    VALUES (1, 1)
    ON CONFLICT (id)
    DO UPDATE SET count = ping_pong_counter.count + 1
    RETURNING count
  `);
  return result.rows[0].count;
}

async function getCounter() {
  const result = await pool.query(
    "SELECT count FROM ping_pong_counter WHERE id = 1",
  );
  return result.rows[0]?.count ?? 0;
}

module.exports = {
  initCounterTable,
  incrementCounter,
  getCounter,
};
