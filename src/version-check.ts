import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkVersion } from "./lib/version.ts";

// This file is built to <plugin root>/skills/seo/scripts/version-check.mjs.
const pluginRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const result = checkVersion(pluginRoot);
process.stdout.write(
  JSON.stringify(result ?? { loaded: null, newest: null, reload: false }, null, 2) + "\n",
);
