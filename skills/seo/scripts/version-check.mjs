// Generated from src/ by build.mjs. Edit the source, not this file.

// src/version-check.ts
import { dirname as dirname2, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// src/lib/version.ts
import { readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
var VERSION = /^\d+\.\d+\.\d+$/;
var manifest = (root) => {
  try {
    return JSON.parse(readFileSync(join(root, ".claude-plugin", "plugin.json"), "utf8"));
  } catch {
    return null;
  }
};
var higher = (a, b) => {
  const [x, y] = [a.split(".").map(Number), b.split(".").map(Number)];
  for (let i = 0; i < 3; i++) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  }
  return false;
};
function checkVersion(pluginRoot2) {
  const own = manifest(pluginRoot2);
  if (!own?.name || !own.version || !VERSION.test(own.version)) return null;
  if (basename(pluginRoot2) !== own.version) return null;
  let siblings;
  try {
    siblings = readdirSync(dirname(pluginRoot2));
  } catch {
    return null;
  }
  let newest = own.version;
  for (const folder of siblings) {
    if (!VERSION.test(folder)) continue;
    const other = manifest(join(dirname(pluginRoot2), folder));
    if (other?.name !== own.name || other.version !== folder) continue;
    if (higher(folder, newest)) newest = folder;
  }
  return { loaded: own.version, newest, reload: newest !== own.version };
}

// src/version-check.ts
var pluginRoot = resolve(dirname2(fileURLToPath(import.meta.url)), "..", "..", "..");
var result = checkVersion(pluginRoot);
process.stdout.write(
  JSON.stringify(result ?? { loaded: null, newest: null, reload: false }, null, 2) + "\n"
);
