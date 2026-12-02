import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as esbuild from "esbuild";

// The bundled scripts are committed so users never run npm install. --check proves the
// committed copies match the source.
const check = process.argv.includes("--check");
const outdir = "skills/seo/scripts";
const target = check ? mkdtempSync(join(tmpdir(), "seo-site-agent-")) : outdir;
const entryPoints = readdirSync("src")
  .filter((file) => file.endsWith(".ts"))
  .map((file) => join("src", file));

await esbuild.build({
  entryPoints,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  outdir: target,
  outExtension: { ".js": ".mjs" },
  legalComments: "inline",
  banner: { js: "// Generated from src/ by build.mjs. Edit the source, not this file." },
});

if (check) {
  const stale = entryPoints
    .map((entry) => entry.replace(/^src\//, "").replace(/\.ts$/, ".mjs"))
    .filter((file) => {
      try {
        return (
          readFileSync(join(target, file), "utf8") !== readFileSync(join(outdir, file), "utf8")
        );
      } catch {
        return true;
      }
    });
  rmSync(target, { recursive: true });
  if (stale.length) {
    console.error(`Out of date, run npm run build: ${stale.join(", ")}`);
    process.exit(1);
  }
}
