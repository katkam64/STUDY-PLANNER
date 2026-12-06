require("dotenv").config();

const path = require("node:path");
const { createDb } = require("./src/db");
const { createApp } = require("./src/app");

const PORT = Number(process.env.PORT) || 3000;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, "data", "planner.db");
const JWT_SECRET =
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV === "production"
    ? null
    : "dev-only-insecure-secret-change-in-env");

if (!JWT_SECRET) {
  console.error("JWT_SECRET environment variable must be set in production.");
  process.exit(1);
}

const db = createDb(DB_PATH);
const app = createApp({ db, jwtSecret: JWT_SECRET });

const server = app.listen(PORT, () => {
  console.log(`Semester Study Planner running at http://localhost:${PORT}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
