import { readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";

export interface VersionCheck {
  /** The version this session is running. */
  loaded: string;
  /** The highest version downloaded beside it. Equal to `loaded` when none is higher. */
  newest: string;
  /** True when a higher version is downloaded and this session has not loaded it. */
  reload: boolean;
}

const VERSION = /^\d+\.\d+\.\d+$/;

const manifest = (root: string): { name?: string; version?: string } | null => {
  try {
    return JSON.parse(readFileSync(join(root, ".claude-plugin", "plugin.json"), "utf8")) as {
      name?: string;
      version?: string;
    };
  } catch {
    return null;
  }
};

// Numeric, part by part: as text "0.1.9" sorts above "0.1.10".
const higher = (a: string, b: string) => {
  const [x, y] = [a.split(".").map(Number), b.split(".").map(Number)];
  for (let i = 0; i < 3; i++) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  }
  return false;
};

/**
 * Claude Code keeps each downloaded version of a plugin in its own folder, named by the
 * version, side by side. A session keeps the folder it started with, so a higher sibling
 * means an update has been downloaded and not loaded. Returns null wherever that layout is
 * not found (a skills-only install, a development checkout): no claim is better than a guess.
 */
export function checkVersion(pluginRoot: string): VersionCheck | null {
  const own = manifest(pluginRoot);
  if (!own?.name || !own.version || !VERSION.test(own.version)) return null;
  if (basename(pluginRoot) !== own.version) return null;
  let siblings: string[];
  try {
    siblings = readdirSync(dirname(pluginRoot));
  } catch {
    return null;
  }
  let newest = own.version;
  for (const folder of siblings) {
    if (!VERSION.test(folder)) continue;
    const other = manifest(join(dirname(pluginRoot), folder));
    // The folder name and the manifest must agree, so a half-written download is not counted.
    if (other?.name !== own.name || other.version !== folder) continue;
    if (higher(folder, newest)) newest = folder;
  }
  return { loaded: own.version, newest, reload: newest !== own.version };
}
