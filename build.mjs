import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as esbuild from "esbuild";

// The bundled scripts are committed so users never run npm install. --check proves the
// committed copies, and the licence notice for what they bundle, match the source.
const check = process.argv.includes("--check");
const outdir = "skills/seo/scripts";
const target = check ? mkdtempSync(join(tmpdir(), "seo-site-agent-")) : outdir;
const NOTICE = "THIRD-PARTY-LICENSES.txt";
const entryPoints = readdirSync("src")
  .filter((file) => file.endsWith(".ts"))
  .map((file) => join("src", file));

const result = await esbuild.build({
  entryPoints,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  outdir: target,
  outExtension: { ".js": ".mjs" },
  legalComments: "inline",
  metafile: true,
  banner: { js: "// Generated from src/ by build.mjs. Edit the source, not this file." },
});

// The notice is built from what esbuild actually bundled, so it cannot drift from the code.
// Keyed by the package's own folder, taken from the last node_modules segment of each input,
// so a second copy nested inside another package is listed too.
const packages = new Set();
for (const input of Object.keys(result.metafile.inputs)) {
  const match = /^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//.exec(input);
  if (match) packages.add(match[1]);
}
let notice = "The scripts in this folder bundle the following open-source packages.\n";
for (const dir of [...packages].sort()) {
  const name = dir.slice(dir.lastIndexOf("node_modules/") + "node_modules/".length);
  const { version } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const file = readdirSync(dir).find((entry) => /^licen[cs]e/i.test(entry));
  if (!file) throw new Error(`No licence file found for bundled package ${name}`);
  notice += `\n\n==== ${name} ${version} ====\n\n${readFileSync(join(dir, file), "utf8").trimEnd()}\n`;
}
writeFileSync(join(target, NOTICE), notice);

if (check) {
  const expected = [
    ...entryPoints.map((entry) => entry.replace(/^src\//, "").replace(/\.ts$/, ".mjs")),
    NOTICE,
  ];
  const stale = expected.filter((file) => {
    try {
      return readFileSync(join(target, file), "utf8") !== readFileSync(join(outdir, file), "utf8");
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
