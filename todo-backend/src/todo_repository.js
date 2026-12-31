const { pool } = require("./db");

async function initTodosTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS todos (
      id SERIAL PRIMARY KEY,
      text TEXT NOT NULL,
      done BOOLEAN NOT NULL DEFAULT FALSE
    )
  `);
}

async function listTodos() {
  const result = await pool.query(
    "SELECT id, text, done FROM todos ORDER BY id ASC",
  );
  return result.rows;
}

async function createTodo(text) {
  const result = await pool.query(
    "INSERT INTO todos (text, done) VALUES ($1, FALSE) RETURNING id, text, done",
    [text],
  );
  return result.rows[0];
}

module.exports = {
  initTodosTable,
  listTodos,
  createTodo,
};
