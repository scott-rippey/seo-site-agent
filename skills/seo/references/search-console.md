# Setting up Google Search Console

Checked: 2026-12-02, against Google's Search Console Help pages:

- https://support.google.com/webmasters/answer/10267942 (getting started)
- https://support.google.com/webmasters/answer/34592 (add a property)
- https://support.google.com/webmasters/answer/9008080 (verify ownership)
- https://support.google.com/webmasters/answer/7576553 (the Performance report)

Google changes this screen from time to time. Before walking someone through it, fetch the "add a
property" and "verify ownership" pages above and follow what they say today. If a step below does
not match what the person sees, believe the person and the page, not this file.

**When a help page will not load.** Google's help pages sometimes return an empty page to an
automated fetch. Try once. If it comes back empty, work from this file, tell the person in one
sentence that you are working from notes checked on the date above, and ask them to say what
they see whenever a step does not match. Do not keep retrying, and do not skip the step.

## Rules for every step here

- **Give the full link with the step.** Never "click Sitemaps in the left menu" on its own. The
  person may not have the tool open, or may be on a different screen. Say where to go, with the
  address, then what to click.
- **Look before setting up.** The first step is always to open
  https://search.google.com/search-console and say what is on the screen. A property may
  already exist.
- **More than one Google account.** If the link opens a marketing page, or shows no property
  when there should be one, the browser is probably signed in to a different Google account.
  Ask which account owns the site's property and have them switch with the account picture at
  the top right. Practice, not documented by Google: once a screenshot or a pasted address
  shows the account number (`/u/1/`) and the property's `resource_id`, give links that include
  both, so every later link lands in the right place.

## When to offer this

In the interview, when the person says they do not have Search Console or does not know what it
is. Offer it once. It is free, it needs only a Google account, and adding a site "does not
affect your website" on Google Search (Google's wording: it only lets you track performance). If
they say no, carry on without it.

It needs the site to be live. If the site is not deployed yet, say so and come back to this
after it is.

## What to tell them first

In two sentences: Search Console is a free Google service that shows which searches bring people
to the site and how many clicked. Setting it up means proving to Google that they own the site,
which takes a few minutes, and data starts to build up over the following days.

## The walk-through

One step per message. After each step, stop and wait for the person to say it is done or to say
what they see. Never give two steps at once. Use the exact names of the buttons, in bold.

1. **Look first.** Ask them to open https://search.google.com/search-console, sign in with the
   Google account they want to own this, and tell you what they see. If their site is already
   listed, there is nothing to set up: go to "Closing checks" below. If they see a welcome or
   add-property screen, carry on. Wait.
2. **Add the site.** Ask them to open the property selector drop-down and choose **+ Add property**. If this is their first time, the add-property
   screen may already be showing. Wait.
3. **Choose the type.** Recommend **URL prefix** and tell them to type the site's full address,
   exactly as the live site uses it, including `https://` (and `www.` only if the site uses it).
   Take the address from the audit. Why URL prefix: it can be verified with a file or a tag,
   which you can add to the code for them. The other choice, **Domain**, covers every subdomain
   but can only be verified by adding a record at their domain provider. Offer Domain only if
   they are comfortable editing DNS records. Wait.
4. **Choose how to prove ownership.** Search Console now shows the methods available. Pick with
   them:
   - **HTML tag** when you can edit the home page's `<head>` in this codebase. This is usually
     the easiest here. Ask them to choose **HTML tag** and paste the tag it shows into the chat.
     It looks like `<meta name="google-site-verification" content="..." />`.
   - **HTML file** when the project has a folder of files served as they are (such as `public/`).
     Ask them to download the file and drop it into the project, and tell you its name.
   - If the site is on a hosting platform such as WordPress, Shopify or Wix, Google's page says
     to look for that platform's own Search Console setting first. Say so and help them find it.
   Wait.
5. **Add it to the code.** This is a change to their project, so say exactly what you will
   change and ask for a yes before you do it.
   - Tag: add it inside `<head>` of the home page, in the place this framework builds the head
     (see `frameworks.md`). It must be in the HTML as served.
   - File: put it where it will be served from the top of the site, unchanged, so that
     the file shows at the top level of their site (their address, a slash, then the file name). Do not rename it or edit its contents.
   Then run the project's build if it has one and confirm the tag or file is in the built
   output. Wait for their yes before editing, and tell them when it is done.
6. **Deploy.** The change has to be live before Google can see it. Ask them to deploy the way
   they normally do. You do not commit, push or deploy for them. Ask them to tell you when it is
   live. Wait.
7. **Check it yourself.** Fetch the live home page (or the file's address) and confirm the tag
   or file is there. If it is not, find out why before they click anything.
8. **Verify.** Ask them to go back to Search Console and click **Verify**. Wait. If it fails,
   ask them to paste the message, and work from that message and Google's verification page.
9. **Tell them what happens next.** The tag or file has to stay in place: removing it loses the
   verification. Data takes a few days to start appearing.
10. **Submit the sitemap, if the site has one.** Search Console has a Sitemaps report where a
    sitemap address can be submitted. Fetch Google's current page for it
    (https://support.google.com/webmasters/answer/7451001) and walk them through what it says,
    using the sitemap address the audit found.

## Closing checks

Run these before leaving Search Console, whether you set it up just now or found it already
there. A property that already exists skips the set-up steps, and these are what gets missed.
One per message.

1. **Is the site's property verified, and in which account?** Note the account for later links.
2. **Which kind of property is it?** A Domain property covers every subdomain, so its numbers
   can mix several sites. Note it in the strategy.
3. **Is the sitemap submitted, and when was it last read?** Give the link to the Sitemaps
   report. If it was never submitted, or was last read long before the sitemap last changed,
   walk them through submitting the address the audit found.
4. **Is there data?** If the Performance report shows any, go to the export below.

## Getting the data later

When there is data (a few weeks is better than a few days), walk them through the export the
same way, one step at a time:

1. In Search Console, open the **Performance** report for search results.
2. Set the date range to the last 3 months.
3. Use the report's export button and choose CSV. Ask what they got: one file or several,
   zipped or not.
4. Ask where the download landed. It is usually a zip in their downloads folder. Unzip it
   yourself into `seo/data/<date>/` in the project.

Then read them with `scripts/search-data.mjs`. Record the date range in the strategy file, since
the files themselves may not say it.
