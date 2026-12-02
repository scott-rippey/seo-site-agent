# seo-site-agent

An SEO expert that works inside your codebase. It is a free plugin for Claude Code, and a skill for
other coding agents.

It audits your site's code and its pages with scripted checks, asks you only what the code cannot
show, writes an SEO strategy, and proposes fixes in batches. Nothing in your project changes until
you approve a batch. Run it again later and it shows what was fixed, what is new, and what is
still open.

## Install

In Claude Code:

```
/plugin marketplace add scott-rippey/seo-site-agent
/plugin install seo-site-agent@seo-site-agent
```

In Cursor, Codex, Gemini CLI and other agents:

```
npx skills add scott-rippey/seo-site-agent
```

You need Node.js 22.19 or newer for the check scripts. There is nothing else to install and no
account to create.

## Use

Open a project that has a website in it and type:

```
/seo-site-agent:seo
```

Or just ask: "Run an SEO audit on this project."

To include the live site, or compare with a competitor:

```
/seo-site-agent:seo https://example.com
/seo-site-agent:seo vs https://competitor.example
```

The site does not have to be live. If it is not, the agent checks the built pages and the code,
and tells you which checks need a live site.

## What happens

1. **Audit.** Scripts check every page it can reach: titles, descriptions, canonical tags,
   redirects, the sitemap, robots.txt, structured data, internal links, images, and whether the
   content is readable without JavaScript. It also checks the site as a whole: pages nothing links
   to, pages that link nowhere, duplicate titles, addresses that redirect. Then it reads your code
   to find where each problem comes from.
2. **A few questions.** What the site is for, who it is for, what they would search for. It does
   not ask what your code already answers.
3. **Strategy.** A file that maps searches to pages and lists requirements the next audit checks.
4. **Fixes in batches.** Ranked by what they are worth. You approve or reject each batch. Approved
   batches are applied and re-checked. Rejected ones are remembered and not raised again.
5. **Re-audit.** Any later run compares against the last one.

## What it writes

Everything goes in one `seo/` folder at the top of your project:

```
seo/
  strategy.md
  decisions.md
  audits/      one report per run
  findings/    the raw results of each run
  data/        exports you add, such as Search Console CSV files
  cache/
```

The folder is kept out of git by default. Delete `seo/.gitignore` if you want the strategy and
history committed and shared with your team.

## What it will not do

- Change your code without an approval.
- Invent numbers. Search volume, difficulty and traffic come from data you provide, or the report
  says "no data". There is no score out of 100.
- Recommend things search engines have retired. Every rule it applies is listed in
  [`skills/seo/references/facts.md`](skills/seo/references/facts.md) with its source and the date
  it was checked.
- Create pages in bulk.
- Commit, push or deploy.

## Real data, if you have it

Export the Performance report from Google Search Console as CSV and put the files in `seo/data/`.
The agent then works from what people actually searched instead of from guesses. No account
connection is needed.

## A guard for new code, if you want one

The agent can add a GitHub Action to your project that runs the checks on every pull request and
fails when a change introduces a new high-severity problem. It needs no account and no secrets.
The agent offers it once and adds it only if you say yes.

## Development

```
npm install
npm test
npm run build
```

The scripts in `skills/seo/scripts/` are built from `src/` and committed, so users never run an
install step. `npm run build:check` fails if they are out of date.

## License

MIT
