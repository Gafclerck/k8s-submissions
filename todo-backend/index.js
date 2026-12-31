const express = require("express");

const app = express();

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
    `Invalid MAX_TODO_LENGTH value: ${process.env.MAX_TODO_LENGTH}`
  );
}

app.use(express.json());

let nextId = 1;
const todos = [];

app.get("/", (req, res) => {
  res.status(200).send("todo-backend ok\n");
});

app.get("/todos", (req, res) => {
  res.json(todos);
});

app.post("/todos", (req, res) => {
  const rawText = req.body?.text;
  if (typeof rawText !== "string") {
    res.status(400).json({ error: "Field 'text' must be a string" });
    return;
  }

  const text = rawText.trim();
  if (!text) {
    res.status(400).json({ error: "Todo text cannot be empty" });
    return;
  }

  if (text.length > MAX_TODO_LENGTH) {
    res
      .status(400)
      .json({ error: `Todo text must be at most ${MAX_TODO_LENGTH} characters` });
    return;
  }

  const todo = {
    id: nextId++,
    text,
    done: false,
  };
  todos.push(todo);
  res.status(201).json(todo);
});

app.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
