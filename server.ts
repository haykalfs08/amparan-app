import express from "express";
import path from "path";
import Database from "better-sqlite3";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET || "amparan-super-secret-key-2026";

// Initialize SQLite database
const dbDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}
const db = new Database(path.join(dbDir, "database.sqlite"));

// Create tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    name TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    type TEXT NOT NULL,
    category TEXT NOT NULL,
    amount INTEGER NOT NULL,
    description TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

// Force reset users to single master user
db.exec("DELETE FROM users");
const insertUser = db.prepare("INSERT INTO users (username, password, role, name) VALUES (?, ?, ?, ?)");
insertUser.run("amparan", bcrypt.hashSync("wargakopeng123", 10), "master", "Pengurus Warga");

// Auth Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token == null) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Auth Routes
  app.post("/api/auth/login", (req, res) => {
    try {
      const { username, password } = req.body;
      const user: any = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
      
      if (!user || !bcrypt.compareSync(password, user.password)) {
        return res.status(401).json({ error: "Username atau password salah" });
      }

      const token = jwt.sign({ id: user.id, username: user.username, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '24h' });
      res.json({ token, user: { id: user.id, username: user.username, role: user.role, name: user.name } });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/auth/me", authenticateToken, (req: any, res) => {
    res.json(req.user);
  });

  // Get all transactions
  app.get("/api/transactions", (req, res) => {
    try {
      const stmt = db.prepare("SELECT * FROM transactions ORDER BY date DESC, id DESC");
      const transactions = stmt.all();
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  // Add transaction
  app.post("/api/transactions", (req, res) => {
    const { date, type, category, amount, description } = req.body;
    if (!date || !type || !category || amount === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    
    try {
      const stmt = db.prepare(`
        INSERT INTO transactions (date, type, category, amount, description) 
        VALUES (?, ?, ?, ?, ?)
      `);
      const info = stmt.run(date, type, category, amount, description);
      res.json({ id: info.lastInsertRowid, success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to add transaction" });
    }
  });

  // Delete transaction
  app.delete("/api/transactions/:id", (req, res) => {
    try {
      const stmt = db.prepare("DELETE FROM transactions WHERE id = ?");
      stmt.run(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete transaction" });
    }
  });

  // Dashboard summary
  app.get("/api/dashboard", (req, res) => {
    try {
      // Calculate totals
      const balanceStmt = db.prepare(`
        SELECT 
          SUM(CASE WHEN type = 'IN' THEN amount ELSE 0 END) - 
          SUM(CASE WHEN type = 'OUT' THEN amount ELSE 0 END) as totalBalance,
          SUM(CASE WHEN type = 'IN' THEN amount ELSE 0 END) as totalIn,
          SUM(CASE WHEN type = 'OUT' THEN amount ELSE 0 END) as totalOut
        FROM transactions
      `);
      const summary = balanceStmt.get() as any;

      // Category breakdown
      const catStmt = db.prepare(`
        SELECT category, 
               SUM(CASE WHEN type = 'IN' THEN amount ELSE -amount END) as balance
        FROM transactions
        GROUP BY category
      `);
      const categories = catStmt.all();

      // Recent transactions
      const recentStmt = db.prepare("SELECT * FROM transactions ORDER BY date DESC, id DESC LIMIT 5");
      const recent = recentStmt.all();

      res.json({
        totalBalance: summary.totalBalance || 0,
        totalIn: summary.totalIn || 0,
        totalOut: summary.totalOut || 0,
        balancesByCategory: categories,
        recentTransactions: recent
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to fetch dashboard" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Support client-side routing
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
