import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const dataDir = path.join(process.cwd(), "data");
const liveDbPath = path.join(dataDir, "pustaka-pahlawan.db");
const seedDbPath = path.join(process.cwd(), "seed-data", "pustaka-pahlawan.db");

// Ensure persistent data directory exists and copy initial DB on first Railway Volume boot
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(liveDbPath) && fs.existsSync(seedDbPath)) {
  fs.copyFileSync(seedDbPath, liveDbPath);
  console.log("[startup] Initial SQLite database copied to persistent volume:", liveDbPath);
}

const port = process.env.PORT || "3000";
const host = "0.0.0.0";
const nextCli = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");

console.log(`[startup] Launching Jejak Pahlawan on http://${host}:${port}`);
const child = spawn(process.execPath, [nextCli, "start", "-H", host, "-p", port], {
  stdio: "inherit",
  env: process.env,
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
