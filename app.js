const path = require("node:path");
const express = require("express");
const cookieParser = require("cookie-parser");
const { createAuthMiddleware } = require("./middleware/auth");
const { createAuthRouter } = require("./routes/auth");
const { createPlannerRouter } = require("./routes/planner");
const { createTasksRouter } = require("./routes/tasks");
const { createBlocksRouter } = require("./routes/blocks");
const { createFocusRouter } = require("./routes/focus");

function createApp({ db, jwtSecret }) {
  const app = express();
  const requireAuth = createAuthMiddleware(db, jwtSecret);

  app.use(express.json({ limit: "200kb" }));
  app.use(cookieParser());

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/auth", createAuthRouter(db, jwtSecret, requireAuth));
  app.use("/api/planner", requireAuth, createPlannerRouter(db));
  app.use("/api/tasks", requireAuth, createTasksRouter(db));
  app.use("/api/blocks", requireAuth, createBlocksRouter(db));
  app.use("/api/focus", requireAuth, createFocusRouter(db));

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  const publicDir = path.join(__dirname, "..", "public");
  app.use(express.static(publicDir));

  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON request body." });
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error." });
  });

  return app;
}

module.exports = { createApp };
