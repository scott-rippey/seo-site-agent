# seo-site-agent

An SEO and AEO expert that works inside your codebase. It is a free plugin for Claude Code, and a
skill for other coding agents.

It audits your site's code and its pages with scripted checks, asks you only what the code cannot
show, writes a strategy, proposes fixes in batches, and drafts the pages your site is missing
from what you know. Nothing in your project changes until
you approve a batch. Run it again later and it shows what was fixed, what is new, and what is
still open.

**Search and AI answers together.** Being cited by AI assistants (Google's AI Overviews, ChatGPT,
Claude, Perplexity) rests on the same things as ranking in search, and Google says so in its own
guide. So this covers both as one job. It checks whether AI crawlers can reach your site, catches
settings that quietly keep a page out of AI answers, and reviews your key pages for whether an
assistant would have a reason to cite them. It will not recommend the things Google says do
nothing, such as `llms.txt` files.

## Install and run, step by step

You need [Claude Code](https://claude.com/claude-code) and Node.js 22.19 or newer. There is no
account to create. The optional speed test also needs Google Chrome, and downloads Google's
Lighthouse the first time it runs.

**1. Open Claude Code in your website's project folder.**

In a terminal, go to the folder that holds your site's code and start Claude Code:

```
cd path/to/your/website
claude
```

**2. Add the plugin.** Type these two lines into Claude Code, one at a time:

```
/plugin marketplace add scott-rippey/seo-site-agent
/plugin install seo-site-agent@seo-site-agent
```

You only do this once. It is then available in every project on your computer.

**3. Run it.** Type:

```
/seo-site-agent:seo
```

If Claude Code says it does not know that command, type `/reload-plugins` and then repeat
step 3. You can also just ask in plain words: "Run an SEO audit on this project."

**4. Answer it, one thing at a time.** It works in turns and keeps its messages short. It tells
you what it is about to check and asks you to confirm. After the audit it gives you the single
most important finding and offers the rest one at a time. It asks a few questions, one per
message. Then it brings you the fixes it proposes, one batch at a time, and you say yes or no to
each. The full detail is always in the report file if you want it.

### Other ways to run it

```
/seo-site-agent:seo https://example.com          include the live site at this address
/seo-site-agent:seo vs https://competitor.example compare with a competitor's site
```

Run the same command again any time. It finds its earlier results and shows what was fixed,
what is new, and what is still open.

The site does not have to be live. If it is not, the agent checks the built pages and the code,
and tells you which checks need a live site.

### Plugin or skill?

Both words appear in Claude Code and they are easy to mix up. A skill is a set of instructions
and scripts that Claude follows for one kind of job. A plugin is the package a skill is
delivered in. You install the plugin once, and it gives you the `seo` skill, which is the
command above.

### Using another coding agent

In Cursor, Codex, Gemini CLI and others that support skills:

```
npx skills add scott-rippey/seo-site-agent
```

Then ask the agent to run an SEO audit on the project.

### Updating and removing

**Easiest: turn on automatic updates, once.** Claude Code keeps automatic updates off for plugins
like this one until you switch them on.

1. In Claude Code, type `/plugin`.
2. Open the **Marketplaces** tab.
3. Select `seo-site-agent`.
4. Switch auto-update on.

New versions then arrive on their own, shortly after you start a session.

**Or update by hand**, in a terminal (not inside Claude Code):

```
claude plugin marketplace update seo-site-agent
claude plugin update seo-site-agent@seo-site-agent
```

To remove it:

```
claude plugin uninstall seo-site-agent@seo-site-agent
```

## What happens

1. **Audit.** Scripts check every page they can reach: titles, descriptions, canonical tags,
   redirects, the sitemap, robots.txt, structured data, internal links, images, and whether the
   content is readable without JavaScript. It also checks the site as a whole: pages nothing links
   to, pages that link nowhere, duplicate titles, addresses that redirect. Then it reads your code
   to find where each problem comes from.
2. **A few questions.** What the site is for, who it is for, what they would search for. It does
   not ask what your code already answers.
3. **Strategy.** A file that maps searches to pages and lists requirements the next audit checks.
4. **Fixes in batches.** Ranked by what they are worth. You approve or reject each batch. Approved
   batches are applied and re-checked. Rejected ones are remembered and not raised again.
5. **New pages.** For a page the strategy says is missing, it asks you for what only you know
   (real cases, your own numbers, your views), agrees an outline, and drafts from that alone. One
   page at a time. It marks a missing fact instead of making one up, and tells you when a page
   is not worth writing.
6. **Re-audit.** Any later run compares against the last one.

## What it writes

Everything goes in one `seo/` folder at the top of your project:

```
seo/
  strategy.md
  decisions.md
  audits/      one report per run
  findings/    the raw results of each audit
  briefs/      your answers and the draft for each new page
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
