---
title: "When agents write the code, the repo has to remember"
description: "How I organize a codebase for a fresh coding agent with a short map, examples worth copying, and checks that catch what stale notes miss."
pubDate: 2026-12-01
updatedDate: 2026-12-09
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

One of my checklists told a coding agent to add code to a file my own checks wouldn't let grow. I'd added the checklist and the check in the same pass.

A teammate could ask me which one to trust. An agent starting a fresh session has to piece together the answer from what it can read and run. A comment gives it an answer in one sentence. Checking that answer means following the code.

In November 2026, Anthropic said Claude, with human guidance, wrote [more than 90% of the changes merged into its core codebase](https://www.anthropic.com/claude-fable-and-mythos-5-2). Even if you hand off just one fix, the agent has the same questions. Where does the behavior live? Which example should it copy? How will it know the change works?

## Give the agent a map

A large context window lets an agent read more. Finding the relevant part is still work. In a 2025 study, Chroma found that [model performance grew less reliable as inputs got longer](https://www.trychroma.com/research/context-rot), even on simple tasks. When I look at what a fresh session has to read, I start with whatever the tool loads automatically, including root instructions and skill descriptions. If two tools need the same project guidance, I keep it in one place.

I organize the repo so the agent can start with a short map and follow it down to the code it needs.

| Level | What to put there | When the agent reads it |
| --- | --- | --- |
| L0 · Map | A root file such as `AGENTS.md` with the main directories, major boundaries, and the command to check a change | At the start |
| L1 · Area | A short note on the area's purpose, invariants, and entry points | When the task reaches that area |
| L2 · Contract | Exported types and signatures, with a short intent comment where the code needs one | When the agent finds a module it may use or change |
| L3 · Code | Implementation and nearby tests | When it needs to understand or change behavior |

Say the task is to add a grace period for late fees. In this hypothetical repo, an old architecture doc points to `billing/`, where the retired code still has passing tests. The root map points to `packages/core/fees`. The area note says dates are UTC and policy lives in config. The agent finds `FeePolicy`, searches for imports from that module, and checks how both callers use it. It can follow the shape of the neighboring penalty rule. After the edit, `verify` runs the tests for both callers.

I keep area notes for decisions the code can't explain, like why a policy lives in one place. I generate factual lists when I need them and check that the paths and symbols in hand-written notes still exist. A reference can pass that check and still describe the code incorrectly.

## Put the rules in code

If I find myself writing out the same recipe for several handlers, I look for a helper they can share. An agent will often copy a nearby handler, so I try to make that handler worth copying. If only one of seventeen handlers has the shape I want, the note points to that one and says the migration is still underway.

I use lint to enforce import boundaries and name files for where they run, as in `payments.server.ts`. When several callers need the same field, I look for a type or schema they can share. The type checker can flag a caller that needs updating. A checklist of callers starts going stale the next time someone adds one.

I put lint, type checks, tests, and any doc checks behind one `verify` command and run it in CI before merge. The agent can choose how to make the change, then run the same checks CI will run. In [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/), Lance Martin recommends giving agents clear completion criteria and checking the finished work. That leaves room to choose a different route when the first one turns out to be wrong.

## Make debt harder to add

An old file may already be over the size limit. A repo-wide rule that blocks every change until the file shrinks makes the rest of the work wait. I use a ratchet. Record the existing exceptions in a baseline, reject increases and new exceptions, and lower the recorded count when the debt shrinks. The failure should name the file or pattern and tell the agent where to put the change.

Here's what a failed check could look like in the hypothetical fees repo.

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

CI can compare the proposed baseline with the target branch so a change can't raise its own limit. If a count drops, the check asks you to record the lower number in the same change. The next edit starts with that lower ceiling.

## What happened on one codebase

I tried this in three passes on a TypeScript app of about 34,000 lines. After each pass, a fresh agent started from the map, planned the same three tasks, and scored the repo on navigation, accuracy of notes, boundaries, patterns, and whether it could tell when it was done. The overall score went from about 6 to just under 7 out of 10, with one agent-scored planning run per pass.

On the last pass, the agent scored the code patterns higher and the notes lower. Every round brought new false statements the checks missed. One note overstated what a table covered. Another said a loader returned a relation it never loaded. The code was getting better and the notes about it were getting worse.

I stopped adding guidelines. I wanted to consolidate schemas and split the largest files. I'd now start by setting up the shared check and fixing the examples an agent is likely to copy. I'd write the map after that, once it could point to code I wanted the agent to follow.

To see whether the changes help, I'd give a fresh agent the same few tasks before and after. I'd count the files it opens before the first correct edit and record any wrong turn caused by a note. I've written about what those wrong turns feel like in [The uneven days of building with agents](/blog/the-uneven-days-of-agentic-building/).

Back in the fees example, the tests can show whether the code applies the grace period as specified. Someone still has to decide when that grace period should start.
