import express from "express";
import Database from "better-sqlite3";

const app = express();
const db = new Database("db.sqlite");
db.pragma("journal_mode = WAL");

// Prepare statements for reads
const getAllUsers = db.prepare("SELECT * FROM users");
const getUserById = db.prepare("SELECT * FROM users WHERE id = ?");
const getPaginatedUsers = db.prepare("SELECT * FROM users LIMIT ? OFFSET ?");

// Prepare statements for writes
const insertUser = db.prepare("INSERT INTO users (name, email) VALUES (?, ?)");
const updateUser = db.prepare("UPDATE users SET name = ?, email = ? WHERE id = ?");
const deleteUser = db.prepare("DELETE FROM users WHERE id = ?");

app.use(express.json());

// Simple response
app.get("/hello", (req, res) => {
  res.json({ message: "Hello World!" });
});

// Query parameters
app.get("/search", (req, res) => {
  const { q, limit = "10" } = req.query;
  res.json({
    query: q,
    limit: parseInt(limit),
    results: Array(parseInt(limit)).fill(`Result for ${q}`),
  });
});

// Route parameters
app.get("/users/:id", (req, res) => {
  const { id } = req.params;
  res.json({
    id,
    username: `user${id}`,
    email: `user${id}@example.com`,
  });
});

// POST with body parsing
app.post("/users", (req, res) => {
  const { username, email } = req.body;
  res.json({
    id: Math.floor(Math.random() * 1000),
    username,
    email,
    created: new Date().toISOString(),
  });
});

app.get("/db/users", (req, res) => {
  const users = getAllUsers.all();
  res.json(users);
});

app.get("/db/users/:id", (req, res) => {
  const user = getUserById.get(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

app.get("/db/users/paginated", (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  const users = getPaginatedUsers.all(limit, offset);
  res.json(users);
});

// Database write operations
app.post("/db/users", (req, res) => {
  const { name, email } = req.body;
  const result = insertUser.run(name, email);
  res.json({
    id: result.lastInsertRowid,
    name,
    email,
    created_at: new Date().toISOString(),
  });
});

app.put("/db/users/:id", (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body;
  const result = updateUser.run(name, email, id);
  if (result.changes === 0) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json({
    id,
    name,
    email,
    updated: true,
  });
});

app.delete("/db/users/:id", (req, res) => {
  const { id } = req.params;
  const result = deleteUser.run(id);
  if (result.changes === 0) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json({ deleted: true, id });
});

// Middleware scenarios
// Simple logging middleware
const loggingMiddleware = (req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    // Simulate logging overhead
  });
  next();
};

// Simple auth middleware (JWT simulation)
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization;
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  // Simulate JWT verification overhead
  const parts = token.split(".");
  if (parts.length !== 3) {
    return res.status(401).json({ error: "Invalid token" });
  }
  req.user = { id: 1, username: "testuser" };
  next();
};

// CORS middleware
const corsMiddleware = (req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type,Authorization");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
};

// Routes with middleware
app.get("/middleware/logging", loggingMiddleware, (req, res) => {
  res.json({ message: "Request logged", timestamp: Date.now() });
});

app.get("/middleware/auth", authMiddleware, (req, res) => {
  res.json({ message: "Authenticated", user: req.user });
});

app.get("/middleware/cors", corsMiddleware, (req, res) => {
  res.json({ message: "CORS enabled", origin: req.headers.origin });
});

app.get("/middleware/all", loggingMiddleware, corsMiddleware, authMiddleware, (req, res) => {
  res.json({
    message: "All middleware applied",
    user: req.user,
    timestamp: Date.now(),
  });
});

app.listen(3031, () => {
  console.log("Express server running on port 3031");
});
