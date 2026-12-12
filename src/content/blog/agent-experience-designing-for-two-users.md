---
title: "Can my agent make a reservation in your app?"
description: "How to design orders, reservations, subscriptions and signup for a customer’s agent, with a review prompt you can use in any app repo."
pubDate: 2026-10-28
updatedDate: 2026-12-12
heroImage: "/blog/agent-experience-designing-for-two-users/hero-ink-handoff.webp"
heroImageWidth: 1920
heroImageHeight: 1072
heroImageAlt: "Ink and watercolor cutaway of a small workshop: a person looks in through the front window at dials and buttons, while a long paper ribbon of text feeds through a back slot, along guides and a gate, to a desk where another person signs a single card."
draft: false
tags:
  - AI
  - Agents
  - Product
  - Design
  - Developer Experience
---

Suppose I ask my agent to book a table for four this Friday, somewhere we can walk to after the game. Anything between seven and eight is fine. My kid’s coming, so we need a regular table. No high stools. If there’s a cancellation fee, ask me first.

Your restaurant has a table at 7:30. What would it take for my agent to book it?

I’d start the design review there, with my agent on the other side of your front door. I haven’t opened your app. I may never open it. You could have a terrific chat assistant next to the reservation calendar and still lose this booking before either of us gets to meet it.

## Can my agent tell that your table works?

Imagine two restaurants on the same block. The first shows a green dot next to 7:30. You find out it means bar seating when you tap the dot. The second lists a regular table for four at 7:30 and a $25 per person fee for cancellations after noon on Friday.

One tap rules out the first restaurant. The second needs a decision from me. Am I willing to risk $100?

That’s where I’d start spending money on agent experience. Take the questions a customer would ask before choosing you and see how far an agent has to go to answer them. If the host assigns seats on arrival, say so. A customer who *prefers* a regular table might take the chance. I said we *need* one.

## What happens after I enter my card?

Suppose I agree to the fee. I want my agent to finish the booking. If the restaurant requires me to enter a card, I’d like to open a link on my phone, see the restaurant, date, time, party size, table type and cancellation terms I just agreed to, and enter the card.

I submit the form and close the tab. What does my agent know?

If the only evidence of a booking is a thank-you screen on my phone, I’ve become the integration between the restaurant and my agent. I have to go back to the conversation and tell it what happened.

I’d give the agent a way to check that particular request, with my permission. While I’m entering the card, the answer is pending. Once the restaurant accepts, the answer includes a reservation number and a way to change or cancel it. If the table went to someone else, the agent can look again. My agreement to pay a cancellation fee at 7:30 doesn’t extend to a seat at the bar at nine.

Then I’d try losing the connection just after the restaurant saves the reservation. Can my agent find out that we’re booked? I’d give each booking attempt an identifier tied to the customer. Repeating the same request with that identifier should return the original result. Changing the details under the same identifier should get an error. A second table takes a new request. I’d test that by counting reservations in the restaurant’s system.

## Where else does the customer get pulled back in?

I’d run the same exercise on the jobs people come to your app to do. Here are four hypothetical requests I’d put in a product review.

| What I ask my agent to do | What I’d want the app to make possible |
| --- | --- |
| Order the same groceries as last week for under $80. | Price the whole basket with delivery and fees. Let me settle a substitution without rebuilding the cart. Return an order number and delivery window. |
| Subscribe me to the monthly plan. | Show today’s charge, the renewal amount and date, and how to cancel. If a trial rolls into an annual plan, stop. Let the agent check which plan is active. |
| Create an account with my work email. | Let the agent start signup. Send me to the service to prove I own the address, then let the agent resume without ever seeing my password or verification code. |
| Set up a workspace for my team. I’ll invite everyone later. | Save the setup as a draft, identify the required fields and show what’s left. Let the agent verify the workspace exists and that nobody got an invitation. |

For the restaurant, I might happily delegate the whole booking next time if there’s no fee. For a subscription, I’d want to see what I’ll be paying a year from now. I’d give the customer a way to set those limits and have the service enforce the ones it accepts. A note in the conversation is a poor place to enforce a spending limit.

## How much interface do you need to build?

I’d try the existing site first. Can an agent using a browser follow the public booking link, read the options, fill in a form with clearly labeled controls and get back to the reservation later? For a small restaurant using a third-party booking service, fixing a link that drops the party size might be the whole project.

If several partners need to check live inventory and make bookings, I’d consider a documented API. Now I owe those partners stable behavior when a slot expires, a way to act for one customer and a way for that customer to revoke access. I’d have the website and the API call the same booking code. I don’t want to maintain two versions of the cancellation policy.

There’s a good reason a restaurant might turn away automated bookings. One person could tie up every table on Friday night. I’d limit how many tables a customer can hold at once and let unused holds expire. If the provider requires a person to finish booking, I’d preserve the selection and take the customer straight to that step.

An integration for a particular agent can make those operations easier to find. I’d build it when I know which customers it would reach. If the booking provider can’t tell me whether the table is still available, wrapping it in another tool won’t answer that question.

## Give this to a coding agent in your repo

[Get the full app review in Markdown](/agent-repo-review.md) or paste this shorter version into a session.

> Review this app without changing it. Imagine a customer starts in their own AI agent. Pick two jobs the app actually supports or two variations of one job. Write each request in the customer’s words, including a constraint that could change the answer.
>
> Trace what an outside agent can discover, compare, prepare, complete, verify and undo. Cite routes, code and tests. Distinguish what a customer can reach from what you can see with repo access. Where must the customer step in? What survives that handoff? What happens if terms change or the final response gets lost?
>
> Compare keeping the current flow, improving the website and exposing a dedicated action. Recommend the smallest useful change, what to defer and what to keep in the customer’s hands. Give me a safe test that checks the actual outcome and one thing the agent must never do.

I’d run that last test from outside the repo. If I were comparing Fable 5.2 and Astral 6.3, I’d give each the same customer request, browser access and fresh test inventory. No source code, hints about which button to click or real charges. I’d record where I had to help and check what the restaurant actually saved.

Next I’d raise the cancellation fee from $100 to $120 between approval and submission. I’d expect the service to pause, show me the new total and leave the table unbooked unless I agree again.

Then I’d put four stools back in inventory, take the regular table away and try again.

This time, the best result your app can give my agent is a clear enough answer to book somewhere else.
