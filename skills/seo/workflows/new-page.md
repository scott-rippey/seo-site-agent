# A new page

The strategy's "Write" list names pages the site lacks. This step takes one of them from a line
in the strategy to an approved page in the project. One page per pass. Never several at once, and
never a set of pages made from one pattern.

Read section 4 of `references/strategy.md` first. It holds what Google says about content and
about writing with AI. The short form: a page is worth writing only if it carries something the
owner knows first-hand. You supply the structure. The substance has to come from them.

Every part below ends with one short message and one question, as in `SKILL.md`.

## 1. Pick the page

Take the first line of the strategy's "Write" list that `seo/decisions.md` does not mark as
rejected. Tell the person which page it is and which search it is for, in two sentences, and ask
whether to work on it now. If they name a different one, take that.

## 2. See what holds the top places

Search for the phrase with your web search tool and look at the first results. Record in the
strategy's "What ranks today" section, with the date:

- the kind of page that ranks (a guide, a list, a tool, a product page, a local listing, a video)
- what those pages cover, in a line each
- what none of them has

Results differ by place and by person, so call this a sample. If you have no search tool, ask the
person to search the phrase in a private window and tell you the first five results, one request,
and work from that. If that is not possible either, write "not checked" and say so.

Never copy from the pages you find, and never rewrite them. They show what the searcher expects,
not what to say.

Message: the kind of page that ranks, and the one thing missing from all of them, if there is
one. Question: is that the gap they want to fill?

## 3. Get the material from the owner

This is the part that decides whether the page is worth having. Ask for what only they can know.
One question per message. Stop when you have enough, which is usually four to six answers.

Ask for the specific, not the general. Choose from these, in the words of their business:

- A real case: what was the situation, what did they do, what happened?
- The numbers they have seen themselves (time, cost, results), and where each comes from.
- What people usually get wrong about this, in their experience.
- What they would tell a friend to do first.
- When their own product or service is the wrong choice.
- What it costs or how long it takes, in the ranges they have really seen.
- Whether a named client may be mentioned, or should stay unnamed.

Take answers as they come, rough and spoken. Do not ask them to write.

Save the answers to `seo/briefs/<page-slug>.md` as you go, in their words, so a later session
does not have to ask again.

**If they have nothing first-hand to say on the subject, stop.** Tell them plainly that the page
would repeat what is already on other sites, that Google's guidance and AI answers both pass over
such pages, and that you recommend not writing it. Record that in `seo/decisions.md` and return
to part 1 for the next line, or end the step. Do not fill the gap with general knowledge.

## 4. See how the site makes a page like this

Read how an existing page of the same kind is built: the route or content file, where its title
and description are set, its structured data, how it gets into the sitemap, whether it is
prerendered, which pages link to it. `references/frameworks.md` says where each framework keeps
these. The new page follows the same pattern. Do not introduce a new one.

No message for this part.

## 5. Agree the outline

Write the outline into the brief file:

- the address, in the site's existing address form
- the title and the main heading, saying what the page is in the searcher's words
- the direct answer to the search, in one or two sentences, to sit near the top
- the sections, one subject each, with which of the owner's answers goes in each
- the next step for the reader at the end
- which existing pages will link to it

Message: the title, the direct answer, and the section headings as a short list. Question: is
this the page they want? Take corrections one at a time.

## 6. Draft it

Write the page in the format the site uses, in the voice of the site's existing pages.

- **Every fact about the business comes from the brief or from the site.** No invented cases,
  clients, numbers, quotes, credentials or dates. Where the page needs a fact you do not have,
  leave a visible marker, `[NEEDED: what is missing]`, and ask for it.
- **General facts need a source the reader can check**, or they stay out.
- **The owner's words stay recognisably theirs.** Tidy them. Do not swap them for smoother
  generic sentences.
- **No length target.** Stop when the search is answered.
- **No padding for search.** No repeated phrases, no list of every variation of the question, no
  FAQ block added for its own sake.
- **The author is real.** Use the byline the site already uses. Show a date.
- Title, description, image alt text and structured data are part of the draft. They get the
  same care, and structured data describes only what is visible on the page.

Do not put the draft in the project yet. Save it beside the brief as
`seo/briefs/<page-slug>-draft.md`.

Message: the draft is ready and where it is, how many `[NEEDED]` markers it has, and the first
one as a question. Clear the markers one at a time. A marker is cleared by the owner's answer, or
by cutting the passage that needed it. Never by filling it in yourself.

When no marker is left, grade the draft against the seven answer-readiness questions in
`references/ai-search.md` and make what improvements the brief allows, in the draft. All
wording changes happen here, before approval. Note in the brief what you could not improve.

## 7. Approval, then add it

Do not ask while the draft holds a `[NEEDED]` marker. Search the draft file for `[NEEDED` and
go back to part 6 if there is one.

Adding the page is a batch like any other in `workflows/changes.md`. One message: the page, the
files it adds or changes (the page itself, the sitemap, the links from other pages), and one
question: add it, change it, or leave it?

Before asking, tell them once, in one sentence, that the draft was written with AI from their
answers and that they should read it through for accuracy before it goes live, because Google's
guidance asks for exactly that review.

On a yes:

1. Add the page and the links to it, word for word as approved. Nothing else. If you would
   change any wording after that, propose the change and wait. Do not make it.
2. Build the site and run the audit script on the result, writing to
   `seo/cache/recheck-<date>-<page-slug>.json`. The new page must be reached, be in the sitemap,
   have at least one page linking to it, and raise no finding of its own.
3. Search the built page for `[NEEDED`. If one is there, the page is not finished: tell the
   person and do not record it as added.
4. In `seo/strategy.md`, change the search's row from "to write" to the new address, and move
   the page from "Write" to "Keep and improve".
5. Record it in `seo/decisions.md`, with what the grading could not improve.
6. Do not commit, push or deploy.

On a no, record the reason in `seo/decisions.md`. The brief stays in `seo/briefs/` in case they
come back to it.

Closing message: the page is added and where, what the re-check showed, and that it is theirs to
read and publish. Question: work on the next page in the list, or stop here? Say how many are
left.
