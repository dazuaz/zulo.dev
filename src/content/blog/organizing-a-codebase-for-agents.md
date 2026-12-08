---
title: "When agents write the code, the repo is their only memory"
description: "Claude now writes over 90% of the changes Anthropic merges. How to organize a codebase for a reader that starts cold every session and believes everything it reads."
pubDate: 2026-12-01
heroImage: "/blog/organizing-a-codebase-for-agents/hero-ink-archive.webp"
heroImageWidth: 1920
heroImageHeight: 1072
heroImageAlt: "Ink and watercolor cutaway of a four-level archive building: a map room at the top, drawers and cabinets below, and a workshop at the bottom. A green trail of light runs down from the map to a lantern resting on the third level. Paper notes peel off a board on the left wall, while a brass ratchet holds firm along the right."
draft: false
tags:
  - AI
  - Agents
  - Developer Experience
  - Workflow
---

In May 2026, more than 80% of the code merged into Anthropic's codebase was written by Claude, by the company's [own count](https://www.anthropic.com/institute/recursive-self-improvement). By November, Anthropic said Claude wrote [over 90% of the changes](https://www.anthropic.com/claude-fable-and-mythos-5-2) merged into its core codebase, with human guidance. Between May and September, merges went from about 2,500 a day to more than 30,000, and Anthropic [moved its monorepo off git](https://www.anthropic.com/research/redesigning-source-control) because nearly every client of its source control was an agent or a job, not a person at a laptop.

That's the frontier, and most companies aren't there. But it shows where the work is going. An application is no longer something a team writes and then maintains. It's something agents write and maintain while people decide what it should do and check that it does.

That changes who a codebase is for. For decades the next reader was a developer, maybe a new hire, maybe you in six months. Now the next reader is almost always an agent, and it reads differently from any of them.

## A reader that starts cold every time

A developer who joins a team spends weeks absorbing things nobody wrote down: which module is legacy, which pattern the lead regrets, which test is flaky. An agent gets none of that. Four differences matter most.

- **The repo is its only memory.** Every session starts from nothing. Anything not in the repository doesn't exist.
- **It copies what it sees.** The nearest example becomes the pattern, good or bad.
- **It believes text.** A stale comment beats the truth. The comment states the answer outright; the code makes the agent work it out.
- **It reads fast, greps well, and follows types.** That makes names and types the cheapest way to help it find its way.

Put those together and the codebase stops being just the product. It's also the prompt. Every file an agent opens shapes the next edit it makes.

## A million tokens is not a million tokens of attention

Frontier models now take a [1M-token context window](https://platform.claude.com/docs/en/models/opus-5/overview) with up to 128K tokens of output. By my rough estimate, a million tokens is somewhere around 80,000 to 100,000 lines of TypeScript. It's tempting to conclude that the whole application fits, so organization no longer matters.

It doesn't work that way. The agent's reasoning, its tool output, and its own edits share that window. And models don't attend to a long context evenly. Chroma [tested 18 models](https://www.trychroma.com/research/context-rot) and found performance grew less reliable as input got longer, even on simple tasks. Anthropic's engineers describe the same limit as an [attention budget](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) that every token draws down, and say the goal is the "smallest possible set of high-signal tokens" for the task.

A full window means the agent sees everything and weighs it unevenly. My rule of thumb: a typical task should need well under 100k tokens of code read.

The budget covers everything a tool loads on its own, not just the files you wrote for agents. Root instruction files like [AGENTS.md](https://openai.com/index/agentic-ai-foundation/), which more than 60,000 projects had adopted by late 2025, nested notes in subfolders, each tool's rule folder, skills, vendored library docs. Inventory all of it and count it. Keep one source of truth that every tool reads. Two agent-facing files that disagree are worse than none.

## Read only as deep as the task needs

The structure that works for me is four levels. The agent goes down only as far as the task requires.

| Level | What it is | Budget | Loaded |
| --- | --- | --- | --- |
| L0 Map | Root file: what exists, where it lives, boundary rules, the verify command | ~1–2k tokens | Always |
| L1 Area | One file per app or domain: purpose, invariants, entry points | ~2–5k tokens | When entering the area |
| L2 Contract | A module's exported types and signatures, plus a one-line intent comment at the top of the file | Small | When calling or changing the module |
| L3 Code | The implementation, with tests next to it | Files under ~400 lines | Only the files being edited |

Each level answers one question: do I need to go deeper, and where? If an agent has to read the implementation to learn what a module does, the contract level is missing. Either the exports are unclear or the intent comment isn't there.

Only L0 and L1 are documents. L2 and L3 are code, kept true by the type checker and an unused-code check. The one-line intent comment is the only prose below the area notes, and it's short on purpose: one line is easy to check in review and hard to let drift far. That's the same idea behind Anthropic's [Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills): load names and short descriptions first, and pull in the full instructions only when the task needs them.

## Prose rots; checks don't

Most advice about agent-friendly codebases comes down to writing better docs. I think that has it backwards. Every sentence in an agent-facing note is a claim the agent will act on, and every claim can go stale. When I applied this structure to my own repo, every round of new notes brought new false statements with it. More on that below.

A codebase compounds or cracks for agents because of four forces, and the fix for each one is mostly code and checks, not prose.

**Too much context goes stale.** Docs that repeat what the code says drift, and agents trust the drift. Notes should hold only intent, invariants, and the reason behind a decision. Generate anything factual, like file maps or export lists, from the code, and make the verify step fail when a note points at a path or names a symbol that no longer exists. A note may say "always," "only," or "never" only when a check enforces it. An agent reads a universal as a fact about the code. If nothing enforces it, write it as intent: "new handlers get a test next to them."

**Polished code compounds.** Because agents copy the nearest example, keep one canonical form per pattern and delete old variants in the same change. GitClear's analysis of 211 million changed lines found that in 2024 [copy-pasted code exceeded moved code](https://www.gitclear.com/ai_assistant_code_quality_2025_research) for the first time, and refactoring fell from a quarter of changed lines to under a tenth. GitClear sells code analytics, so weigh that accordingly, but the mechanism is easy to see: copying the nearest block is always cheaper in the moment than consolidating it.

So prefer a helper to a recipe. When a check appears a third time, it becomes a function, and the note names the function instead of listing steps. Agents copy code, not prose.

Prefer a table to a ladder of conditionals, too. When cases differ only in data, such as status transitions or permissions, declare them as rows in one typed table, so adding a case means adding a row.

Be honest about which example is canonical. If one handler has the target shape and sixteen don't, the note says "target shape, 1 of 17 migrated," or the agent will copy one of the sixteen.

**Mixed code cracks.** When a module mixes concerns, an edit for one concern breaks the other, and the agent can't see why. Give each module one concern and enforce the boundaries with lint. Draw them where the code runs, not where the folders happen to be: put the runtime in the file name, as in `payments.server.ts`, and use the marker your bundler already enforces. A boundary sentence in a note should restate the lint config, never describe how the folder is supposed to work.

**Siloed code misdirects.** If an agent can't see that a capability already exists, it builds a second one. Keep a capability index in the map ("late fees → `packages/core/fees`"). Don't hand-write a list of a module's consumers; consumers are a search query, and the map says which query to run. For a change that cuts across many files, like a new field on a core record, try first to make it one declaration the rest derive from, so the type checker tells the agent when it's done. Next best is a test that fails when two copies drift. A written checklist of files to touch is the weakest option, because nothing can check that it's complete.

## Debt is a ratchet, not a paragraph

The usual way to warn an agent off bad code is a "known debt, don't copy" list in the map. It names a few offenders, misses the rest, and stops nothing from growing. Agents also don't reread the map halfway through an edit.

A ratchet works better:

- **Debt lives in a baseline file that verify reads.** It lists every file over the size limit and a count of every pattern that has a better replacement.
- **Nothing listed may get worse, and nothing new may join.** A listed file can't grow, a new file can't cross the limit, and a count can't rise.
- **Every failure names the replacement.** "Don't copy this" without an alternative gets copied anyway. The error says which function to use.
- **Dead code gets deleted, not listed.** If a search finds no caller, it goes in the same change.

Here's a hypothetical baseline with two entries, and what verify prints when an agent's edit breaks it:

```text
# debt-baseline.txt
src/loans/posting.ts      lines  812
pattern rawFetch          count   23

$ bun run verify
✗ src/loans/posting.ts grew from 812 to 830 lines.
  Put new fee logic in packages/core/fees instead.
✗ rawFetch count rose from 23 to 24.
  Use apiClient from packages/core/http.
```

The baseline is exact, so verify also fails when something shrinks, until the lower number is recorded. That keeps the file a true debt list and makes every improvement show up in the diff.

## A hypothetical: one feature, four outcomes

Say an agent is asked to add a grace period to late fees on loan payments. Here's how the same request plays out in four codebases. All of it is invented to illustrate the forces above.

- **Too much context.** The agent loads a 40k-token architecture doc that says fees live in `billing/`. They moved to `core/fees` last month. It edits the wrong place, and the tests pass because `billing/` is dead code.
- **Too mixed.** Fees, payment posting, and notifications share one 2,000-line file. The agent adds the grace period, notification timing breaks, and nothing connects the two.
- **Too siloed.** Another app has its own `calculateLateFee`. The agent finds that one first and builds a third.
- **Well organized.** The map says late fees live in `packages/core/fees`. The area note says fees are pure functions, dates are UTC, and policy lives in config. The `FeePolicy` type sits at the top of the file, and a search for its import path finds both consumers. The agent edits a 200-line file, copies the shape of the neighboring `prepaymentPenalty`, and runs verify. Lint confirms nothing crossed a boundary, and both consumers' tests run.

In the last case the agent reads perhaps 15k tokens and changes one place. It also leaves one more example of the canonical shape behind, which is what the next agent will copy.

## What happened when I applied it

I applied these guidelines to one repository, a TypeScript app of about 34,000 lines, in three passes. After each pass, a fresh agent planned the same three tasks starting from the map and scored the codebase out of 10 on navigation, truthful docs, boundaries, patterns, and whether it could tell when it was done. It was one agent-judged run per pass, so read the direction, not the decimals.

The first pass, a map, area notes, folder lint rules, and one verify command, scored about 6. The second added runtime file names, shared helpers, the ratchet, CI, and checklists for cross-cutting changes, and reached 6.6. The third added typed tables, a drift test, and note fixes, and reached 6.8.

Three passes of guidance moved the total by less than a point, and two things explain why. First, every round of new notes contained new false statements that no script caught: an overclaim about what a table covered, a relation that one loader didn't actually load, and a checklist that told the agent to add code to a file the ratchet had frozen. I'd introduced those checklists in the second pass myself, which is part of why I now rank them last. Second, in the third pass the truthful-docs score fell from 7 to 6 while patterns rose from 5 to 6. The code was getting better and the notes about it were getting worse.

That's where I stopped writing guidelines. As far as I could tell, what was left to gain was in the code: one schema instead of several, the largest files split. So the order of the work matters more than the documents:

1. **Make verify exist and run by itself.** One command for lint, boundaries, types, tests, and doc checks, wired into CI and a pre-commit hook. A check the agent has to remember is a suggestion.
2. **Fix the code the notes would have to apologize for.** Rename by runtime, extract repeated checks into helpers, delete dead code.
3. **Turn what's left into a ratchet.**
4. **Write the map and area notes last,** so they describe the code as it now is.
5. **Measure.** Give two or three cross-area tasks to a fresh agent, before and after. Count files opened, lines read before the first correct edit, and any wrong belief the docs caused. If the numbers didn't move, the change was decoration.

Before a note change merges, have a fresh agent check each statement against the code, and cut whatever it can't confirm. Fewer sentences mean fewer falsehoods.

## Memory that's enforced

Anthropic says it has already hit the next constraint: as agents push more code through the organization, [human review has become a bottleneck](https://www.anthropic.com/institute/recursive-self-improvement). Most teams aren't merging at that volume, but the shape is the same anywhere agents write most of the code. The writing gets cheap and the reading doesn't.

A check doesn't replace a reviewer's judgment. It takes over the part of review that's a rule, and it applies that rule to every change without getting tired or drifting from the code. A note helps the agent that happens to read it. A check holds for every agent that comes after.

That's the difference between memory the repo asserts and memory it enforces. When agents write and maintain the application, people's work moves up a level: deciding what the system should do, and writing the rules the agents can't argue with.

I wrote about the human side of this, the days agents make building feel light and the days they lead you down side alleys, in [The uneven days of building with agents](/blog/the-uneven-days-of-agentic-building/). A codebase that tells the agent the truth won't make every day a good one. It does close off one of the alleys.
