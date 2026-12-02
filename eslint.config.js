import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores([
    "skills/seo/scripts/",
    "node_modules/",
    "source/",
    "docs/",
    "tests/fixtures/",
    "evals/fixtures/",
  ]),
  js.configs.recommended,
  tseslint.configs.recommended,
  // These files are ES modules, so the CommonJS names (require, module) are not available.
  { files: ["**/*.mjs"], languageOptions: { globals: globals.nodeBuiltin } },
);
