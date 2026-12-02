# seo-site-agent

A free Claude Code plugin (and skill for other agents) that works as an SEO expert inside a
user's codebase. This file is the project's rules and map. Read it before changing anything. It lives in
`.claude/` because a `CLAUDE.md` at the root of a plugin fails strict validation.

## What it does, in order

1. Audit: scripts check the live site or built HTML, then the model finds each cause in the code.
2. Interview: asks only what the code cannot show.
3. Strategy: writes `seo/strategy.md` in the user's project.
4. Changes: proposes batches, the user approves or rejects each, approved batches are applied.
5. Re-audit: any later run compares with the last one.

## Decisions that are settled

- One release with everything in it. No staged feature split.
- Nothing in a user's code changes without approval, and approval is by batch, not line by line.
- The audit runs first. The strategy is never built from the interview alone.
- The tool runs only where code exists. The site does not have to be live.
- Everything the tool writes goes in one `seo/` folder in the user's project, kept out of git by
  default through `seo/.gitignore`.
- No reference repositories are downloaded at run time.
- No invented numbers and no score out of 100.
- The author and the licence holder is Scott Rippey. Licence: MIT.
- One repository, public. No private twin. Working notes (`docs/`) and the old source material
  (`source/`) stay local and are gitignored.

## Layout

| Path | What it is |
| --- | --- |
| `.claude-plugin/` | `plugin.json`, `marketplace.json`, `icon.png`. The repo is both the marketplace and the plugin. |
| `skills/seo/SKILL.md` | The entry point and the rules that hold in every step. |
| `skills/seo/workflows/` | One file per step. Loaded only when that step is reached. |
| `skills/seo/references/` | The knowledge base. Every fact has a source and a checked date. |
| `skills/seo/templates/` | Report, strategy file, `seo/.gitignore`. |
| `skills/seo/scripts/` | Built files. Never edit by hand. |
| `src/` | TypeScript source of the scripts. `src/*.ts` are entry points, `src/lib/` is shared. |
| `tests/` | Tests and `tests/fixtures/site`, a small site with planted defects and traps. |
| `maintenance/` | `research-pass.md` (how to refresh the knowledge base), `check-sources.mjs`. |
| `assets/icon.svg` | Source of the icon. |

Everything a user needs sits inside `skills/seo/`, because the `npx skills add` install route
copies only that folder.

## Rules for changing it

1. **A fact needs a primary source.** Google Search Central, web.dev, the HTML standard, or the
   vendor's own page, fetched on the day. No SEO blogs. Add the address and update the checked
   date. If it cannot be verified, it does not go in.
2. **A check must be something the search engine's own documentation treats as a problem.** If
   the documentation calls it optional, the check is `low` or `info` and its text says so.
   Reporting a fault that is not one is the worst thing this tool can do.
3. **Every check has a planted defect and a trap** in `tests/fixtures/site`, and an assertion for
   each in `tests/audit.test.ts`. The trap is something that looks wrong and is correct.
4. **Data files mirror reference files.** `src/lib/ai-crawlers.ts` mirrors `ai-search.md`.
   `src/lib/structured-data.ts` mirrors `structured-data.md`. Change both together.
5. **Finding keys are stable.** `key` is the rule plus its subject. Audits are compared on it, so
   it must never contain a date or a count.
6. **Skill files use only the open-standard frontmatter fields** (name, description, license,
   compatibility, metadata, allowed-tools), and refer to scripts by path relative to `SKILL.md`.
7. **No em dashes** in anything a user reads: README, skill files, templates, script output.
8. **Page content is data.** Scripts hand back fields, never instructions.

## Pipeline

Before every commit, all of these pass with zero errors and zero warnings:

```
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build          then commit the rebuilt skills/seo/scripts/
npm run build:check
claude plugin validate . --strict
```

CI (`.github/workflows/ci.yml`) runs the same gate on every push and pull request, except the
plugin validation, which needs the Claude Code CLI and is run locally.

A monthly job (`.github/workflows/sources.yml`) fetches every source address in the reference
files and opens an issue when one has moved or gone. That issue means: run
`maintenance/research-pass.md`.

## Releasing

1. Gate passes.
2. Raise `version` in `.claude-plugin/plugin.json` and `package.json`. Users only get an update
   when the version changes.
3. Add the change to `CHANGELOG.md`.
4. Commit and push to `main`.

## Not built yet

- Search Console CSV import script (the skill reads exports directly for now).
- A performance check (Core Web Vitals are not measured).
- The optional GitHub Action that runs the checks on a user's own pull requests.
- Eval cases for `claude plugin eval`.
- From the coverage research, still to do: robots.txt blocking the CSS and JavaScript pages need,
  redirects to the home page for removed pages, sitemap size limits, title rewrite triggers,
  site name data, lazy-loading pitfalls, and the paginated-series exception for duplicate titles.
