const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
const MAX_TODO_LENGTH = 140;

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
