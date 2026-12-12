# Can a customer’s AI agent use this app?

Review the product in this repo. You are a coding agent with source access. The customer’s agent starts outside the app with only the customer’s request and the tools and permissions actually available to it. Keep these perspectives separate.

Work read-only. Follow repo instructions. Do not create accounts, submit forms, use credentials, contact live services, place orders or modify data. Propose isolated tests with synthetic data for later execution. Never bypass verification or anti-abuse controls.

## Find the jobs customers delegate

Inspect public entry points, routes, UI, documentation, schemas, business rules and tests. Identify the product and inventory its actual customer actions. Consider placing an order, subscribing, reserving, creating an account, completing onboarding, changing a choice and cancelling. Skip unsupported jobs. For a content site, follow discovery through the actual inquiry or referral.

Choose one common job and one with costly consequences, or two variations of the only job. Explain the selection. Label assumptions about demand. Write realistic hypothetical customer requests with hard limits, preferences and the authority granted. Distinguish “find options” from “book it.”

## Walk each job from outside

Start with a public URL or documented integration. For each step cite paths and symbols, routes or tests. Distinguish public, signed-in, explicitly delegated and internal-only capabilities. An internal endpoint alone is no evidence of a supported external action. Mark what needs runtime or third-party verification.

1. **Find and compare.** Can the agent discover the action and read current options, availability, units, currency, local time, total cost, renewal terms and restrictions that matter? Can it distinguish unknown from unavailable?
2. **Prepare.** Can it validate inputs, quote or save a draft without committing? What expires? Does a hold consume inventory? What happens if the price, terms or availability change?
3. **Authorize.** Who can act for which customer and account? Where are scope, spending limits, consent and revocation enforced? Can the customer complete identity checks, payment or terms acceptance directly with the service and resume the same task without sharing secrets?
4. **Commit.** Identify the exact action that creates an obligation or sends a message. Can the service reject stale or unauthorized submissions? What prevents a timeout, retry or double click from creating duplicates? How does the service limit abuse while allowing legitimate delegation?
5. **Confirm and recover.** How can the authorized agent distinguish pending, confirmed, failed and unknown outcomes after losing the response? Can it retrieve a durable reference, correct mistakes, amend or cancel within policy, and explain any remaining cost? Check for cross-account exposure.

## Return a product decision

- Lead with how far the customer’s agent can get today and the first change worth shipping. Summarize each journey in a table with step, evidence, blocker, customer impact and uncertainty.
- Rank at most three improvements by likely reach, severity, implementation effort, upkeep and risk. Avoid invented metrics. Compare doing nothing, improving accessible HTML or deep links, and adding a documented API or agent tool. Consider third-party limits and reuse the same business rules across interfaces. Explain when the larger investment would pay off.
- For the first change, give the relevant code locations, a concrete example of inputs and outcomes, who must approve what, and a failure the change cannot solve. Name one thing to defer and one decision to preserve for the customer.
- Provide a black-box test plan with customer prompts and separate evaluator checks. Include success, an unmet hard constraint, changed terms, interrupted human verification, a lost response and a duplicate retry where applicable. Check authoritative records and forbidden side effects, including unwanted invitations, charges or subscriptions.
- Compare the current and proposed experiences in isolated, resettable environments. Keep tools, permissions and starting data fixed across repeated runs per model. Track correct completions, correct stops, customer interventions, false confirmations and unintended actions separately. State what result would reverse your recommendation.
