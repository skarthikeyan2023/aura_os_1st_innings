import express from "express";
import path from "path";
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from "vite";
import { startMatchSimulator } from "./src/services/matchSimulator.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Start the match simulator
  startMatchSimulator().catch(err => console.error("Failed to start simulator:", err));

  console.log(`__dirname: ${__dirname}`);
  console.log(`Current working directory: ${process.cwd()}`);
  console.log(`NODE_ENV: ${process.env.NODE_ENV}`);

  // Determine dist path
  const isProd = process.env.NODE_ENV === "production";
  // If running from root/server.ts, __dirname is root.
  // If running from root/dist/server.cjs, __dirname is root/dist.
  const distPath = isProd ? __dirname : path.join(__dirname, 'dist');
  console.log(`Target distPath: ${distPath}`);

  // Vite middleware for development
  if (!isProd) {
    console.log("Starting in DEVELOPMENT mode with Vite middleware");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in PRODUCTION mode serving static files from", distPath);
    app.use(express.static(distPath));
    
    // Catch-all route to serve index.html for SPA
    app.get('*', (req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      res.sendFile(indexPath, (err) => {
        if (err) {
          console.error(`Error sending index.html: ${err.message}`);
          res.status(404).send("Application shell not found. Please ensure the build completed successfully.");
        }
      });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
