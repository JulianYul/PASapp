import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = fileURLToPath(new URL("../", import.meta.url));
const cliPath = path.join(
  repositoryRoot,
  "node_modules",
  "firebase-tools",
  "lib",
  "bin",
  "firebase.js",
);

// Keep Firebase CLI state inside this ignored checkout, not the user's global config.
process.env.XDG_CONFIG_HOME = path.join(repositoryRoot, ".firebase-cli-config");

const child = spawn(process.execPath, [cliPath, ...process.argv.slice(2)], {
  cwd: repositoryRoot,
  env: process.env,
  stdio: "inherit",
});

child.on("error", (error) => {
  console.error("Unable to start the local Firebase CLI:", error.message);
  process.exitCode = 1;
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exitCode = code ?? 1;
});
