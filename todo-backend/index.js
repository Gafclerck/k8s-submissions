const express = require("express");
const { initTodosTable } = require("./src/todo_repository");
const createRouter = require("./src/routes");

const requireEnv = (name) => {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
};

const PORT = Number(requireEnv("PORT"));
const MAX_TODO_LENGTH = Number(requireEnv("MAX_TODO_LENGTH"));

if (!Number.isInteger(PORT) || PORT <= 0) {
  throw new Error(`Invalid PORT value: ${process.env.PORT}`);
}
if (!Number.isInteger(MAX_TODO_LENGTH) || MAX_TODO_LENGTH <= 0) {
  throw new Error(
    `Invalid MAX_TODO_LENGTH value: ${process.env.MAX_TODO_LENGTH}`,
  );
}

const app = express();

app.use(express.json());
app.use(createRouter({ maxTodoLength: MAX_TODO_LENGTH }));

async function start() {
  await initTodosTable();
  app.listen(PORT, () => {
    console.log(`Server started in port ${PORT}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
