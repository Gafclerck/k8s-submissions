const express = require("express");
const { listTodos, createTodo } = require("./todo_repository");

function createRouter({ maxTodoLength }) {
  const router = express.Router();

  router.get("/", (req, res) => {
    res.status(200).send("todo-backend ok\n");
  });

  router.get("/todos", async (req, res) => {
    try {
      const todos = await listTodos();
      res.json(todos);
    } catch (error) {
      console.error("Failed to fetch todos:", error);
      res.sendStatus(500);
    }
  });

  router.post("/todos", async (req, res) => {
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

    if (text.length > maxTodoLength) {
      res
        .status(400)
        .json({ error: `Todo text must be at most ${maxTodoLength} characters` });
      return;
    }

    try {
      const todo = await createTodo(text);
      res.status(201).json(todo);
    } catch (error) {
      console.error("Failed to create todo:", error);
      res.sendStatus(500);
    }
  });

  return router;
}

module.exports = createRouter;
