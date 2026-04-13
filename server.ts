import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs/promises";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const DATA_DIR = path.join(process.cwd(), "data");
  const CHAPTERS_FILE = path.join(DATA_DIR, "chapters.json");
  const NOTES_FILE = path.join(DATA_DIR, "notes.json");

  // Ensure data directory exists
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    if (!(await fs.stat(CHAPTERS_FILE).catch(() => false))) {
      await fs.writeFile(CHAPTERS_FILE, JSON.stringify([]));
    }
    if (!(await fs.stat(NOTES_FILE).catch(() => false))) {
      await fs.writeFile(NOTES_FILE, JSON.stringify([]));
    }
  } catch (err) {
    console.error("Error initializing data directory:", err);
  }

  // API Routes
  app.get("/api/chapters", async (req, res) => {
    try {
      const data = await fs.readFile(CHAPTERS_FILE, "utf-8");
      res.json(JSON.parse(data));
    } catch (err) {
      res.status(500).json({ error: "Failed to read chapters" });
    }
  });

  app.post("/api/chapters", async (req, res) => {
    try {
      await fs.writeFile(CHAPTERS_FILE, JSON.stringify(req.body, null, 2));
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Failed to save chapters" });
    }
  });

  app.get("/api/notes", async (req, res) => {
    try {
      const data = await fs.readFile(NOTES_FILE, "utf-8");
      res.json(JSON.parse(data));
    } catch (err) {
      res.status(500).json({ error: "Failed to read notes" });
    }
  });

  app.post("/api/notes", async (req, res) => {
    try {
      await fs.writeFile(NOTES_FILE, JSON.stringify(req.body, null, 2));
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Failed to save notes" });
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
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
