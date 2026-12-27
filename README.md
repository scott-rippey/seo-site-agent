# seo-site-agent

An SEO and AEO expert that works inside your website's code. Free. A plugin for Claude Code, and
a skill for other coding agents.

It audits the site, asks you a few questions, writes a strategy, and proposes fixes you approve
one batch at a time. It covers search engines and AI answers (Google's AI Overviews, ChatGPT,
Claude, Perplexity) as one job.

## Start

You need [Claude Code](https://claude.com/claude-code) and Node.js 22.19 or newer. The optional
speed test also needs Google Chrome, and downloads Google's Lighthouse the first time it runs.

**1. Open Claude Code in your website's project folder.** In a terminal, go to the folder:

```
cd path/to/your/website
```

Then start Claude Code:

```
claude
```

**2. Add the plugin.** You only do this once. Type this into Claude Code:

```
/plugin marketplace add scott-rippey/seo-site-agent
```

When that finishes, type this:

```
/plugin install seo-site-agent@seo-site-agent
```

**3. Turn on updates. Do not skip this.** Claude Code does not update plugins like this one
unless you switch it on, so without this step you stay on the version you installed and miss
every fix. You only do this once.

1. Type `/plugin`
2. Open the **Marketplaces** tab
3. Select `seo-site-agent`
4. Switch auto-update on

How updates reach you is under [Updating](#updating).

**4. Run it.**

```
/seo-site-agent:seo
```

If Claude Code does not know that command, type `/reload-plugins` and run it again.

**5. Answer it.** It asks one thing at a time. Nothing in your project changes until you say yes.

## What to expect

1. **Audit.** It checks every page it can reach, then finds the cause of each problem in your
   code. You get a report and the single most important finding.
2. **A few questions.** Only what the code cannot show: what the site is for, who it is for.
3. **Strategy.** Which searches the site should be found for, and which page answers each.
4. **Fixes.** One batch at a time. You approve or skip each. Approved ones are applied and
   re-checked.
5. **New pages.** For a page the site is missing, it asks you for what only you know and drafts
   from that. It never makes up facts about your business.

Run the same command again later and it shows what was fixed, what is new, and what is still
open.

Everything it writes goes in one `seo/` folder in your project, kept out of git by default. The
site does not have to be live.

## Other ways to run it

All of these are optional.

To include your live site, add its address:

```
/seo-site-agent:seo https://example.com
```

To compare with a competitor's site, add `vs` and their address:

```
/seo-site-agent:seo vs https://competitor.example
```

If your rankings or traffic dropped, say so:

```
/seo-site-agent:seo my rankings dropped
```

It works out whether the drop is real, whether it lines up with a Google update, and what kind it is,
before it suggests changing anything. You need Google Search Console for a clear answer.

## Updating

An update has two parts.

**Downloading it** happens once for the whole computer. With auto-update on (step 3 of Start),
Claude Code does this by itself whenever you start it.

**Loading it** happens in each Claude Code session. A session you start after the download
has the new version. A session that was already open keeps the old one until you type:

```
/reload-plugins
```

If you are not sure which you have, type that before you run the agent. It does no harm.

### Updating by hand

Only if you did not turn auto-update on. To download a new version by hand, there are two commands, because Claude Code updates in two stages.
Run them in a terminal, not inside Claude Code.

First, fetch the list of versions:

```
claude plugin marketplace update seo-site-agent
```

Then install the new one. Without the first command, this one reports that you are already
up to date:

```
claude plugin update seo-site-agent@seo-site-agent
```

Then load it. In each Claude Code session that is open, type:

```
/reload-plugins
```

What changed in each version is in [CHANGELOG.md](CHANGELOG.md).

## Removing it

```
claude plugin uninstall seo-site-agent@seo-site-agent
```

## What it will not do

- Change your code without your approval.
- Invent numbers. There is no score out of 100, and no guessed search volumes.
- Recommend things search engines have retired. Every rule it uses is in
  [`facts.md`](skills/seo/references/facts.md) with its source and the date it was checked.
- Create pages in bulk.
- Commit, push or deploy, unless you tell it to.

## Other coding agents

In Cursor, Codex, Gemini CLI and others that support skills:

```
npx skills add scott-rippey/seo-site-agent
```

Then ask the agent to run an SEO audit on the project.

## Development

```
npm install
```

```
npm test
```

```
npm run build
```

The scripts in `skills/seo/scripts/` are built from `src/` and committed, so users never run an
install step.

## License

MIT
