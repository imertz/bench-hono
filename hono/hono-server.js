import { Hono } from "hono";
import { Database } from "bun:sqlite";

const app = new Hono();
const db = new Database("db.sqlite");
db.exec("PRAGMA journal_mode = WAL;");

// Prepare statements for reads
const getAllUsers = db.prepare("SELECT * FROM users");
const getUserById = db.prepare("SELECT * FROM users WHERE id = ?");
const getPaginatedUsers = db.prepare("SELECT * FROM users LIMIT ? OFFSET ?");

// Prepare statements for writes
const insertUser = db.prepare("INSERT INTO users (name, email) VALUES (?, ?)");
const updateUser = db.prepare("UPDATE users SET name = ?, email = ? WHERE id = ?");
const deleteUser = db.prepare("DELETE FROM users WHERE id = ?");

// Simple response
app.get("/hello", (c) => {
  return c.json({ message: "Hello World!" });
});

// Query parameters
app.get("/search", (c) => {
  const q = c.req.query("q");
  const limit = parseInt(c.req.query("limit") || "10");
  return c.json({
    query: q,
    limit,
    results: Array(limit).fill(`Result for ${q}`),
  });
});

// Route parameters
app.get("/users/:id", (c) => {
  const { id } = c.req.param();
  return c.json({
    id,
    username: `user${id}`,
    email: `user${id}@example.com`,
  });
});

// POST with body parsing
app.post("/users", async (c) => {
  const body = await c.req.json();
  return c.json({
    id: Math.floor(Math.random() * 1000),
    username: body.username,
    email: body.email,
    created: new Date().toISOString(),
  });
});

// Add new database routes
app.get("/db/users", (c) => {
  const users = getAllUsers.all();
  return c.json(users);
});

app.get("/db/users/:id", (c) => {
  const { id } = c.req.param();
  const user = getUserById.get(id);
  if (!user) return c.json({ error: "User not found" }, 404);
  return c.json(user);
});

app.get("/db/users/paginated", (c) => {
  const page = parseInt(c.req.query("page")) || 1;
  const limit = parseInt(c.req.query("limit")) || 10;
  const offset = (page - 1) * limit;

  const users = getPaginatedUsers.all(limit, offset);
  return c.json(users);
});

// Database write operations
app.post("/db/users", async (c) => {
  const { name, email } = await c.req.json();
  const result = insertUser.run(name, email);
  return c.json({
    id: result.lastInsertRowid,
    name,
    email,
    created_at: new Date().toISOString(),
  });
});

app.put("/db/users/:id", async (c) => {
  const { id } = c.req.param();
  const { name, email } = await c.req.json();
  const result = updateUser.run(name, email, id);
  if (result.changes === 0) {
    return c.json({ error: "User not found" }, 404);
  }
  return c.json({
    id,
    name,
    email,
    updated: true,
  });
});

app.delete("/db/users/:id", (c) => {
  const { id } = c.req.param();
  const result = deleteUser.run(id);
  if (result.changes === 0) {
    return c.json({ error: "User not found" }, 404);
  }
  return c.json({ deleted: true, id });
});

// Middleware scenarios
// Simple logging middleware
const loggingMiddleware = async (c, next) => {
  const start = Date.now();
  await next();
  const duration = Date.now() - start;
  // Simulate logging overhead
};

// Simple auth middleware (JWT simulation)
const authMiddleware = async (c, next) => {
  const token = c.req.header("authorization");
  if (!token) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  // Simulate JWT verification overhead
  const parts = token.split(".");
  if (parts.length !== 3) {
    return c.json({ error: "Invalid token" }, 401);
  }
  c.set("user", { id: 1, username: "testuser" });
  await next();
};

// CORS middleware
const corsMiddleware = async (c, next) => {
  c.header("Access-Control-Allow-Origin", "*");
  c.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  c.header("Access-Control-Allow-Headers", "Content-Type,Authorization");
  if (c.req.method === "OPTIONS") {
    return c.text("", 200);
  }
  await next();
};

// Routes with middleware
app.get("/middleware/logging", loggingMiddleware, (c) => {
  return c.json({ message: "Request logged", timestamp: Date.now() });
});

app.get("/middleware/auth", authMiddleware, (c) => {
  return c.json({ message: "Authenticated", user: c.get("user") });
});

app.get("/middleware/cors", corsMiddleware, (c) => {
  return c.json({ message: "CORS enabled", origin: c.req.header("origin") });
});

app.get("/middleware/all", loggingMiddleware, corsMiddleware, authMiddleware, (c) => {
  return c.json({
    message: "All middleware applied",
    user: c.get("user"),
    timestamp: Date.now(),
  });
});

export default {
  port: 3032,
  fetch: app.fetch,
};
