import express from "express";

interface Todo {
  id: number;
  title: string;
  done: boolean;
}

const app = express();
const port = Number(process.env.API_PORT ?? 3001);

app.use(express.json());

let nextId = 3;
const todos: Todo[] = [
  { id: 1, title: "Learn MCP basics", done: false },
  { id: 2, title: "Build first tool", done: false }
];

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "api-server" });
});

app.get("/todos", (_req, res) => {
  res.json(todos);
});

app.post("/todos", (req, res) => {
  const title = String(req.body?.title ?? "").trim();

  if (!title) {
    res.status(400).json({ error: "title is required" });
    return;
  }

  const todo: Todo = { id: nextId++, title, done: false };
  todos.push(todo);

  res.status(201).json(todo);
});

app.listen(port, () => {
  console.log(`API server running on http://localhost:${port}`);
});
