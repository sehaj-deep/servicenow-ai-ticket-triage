# AI Ticket Triage on ServiceNow

A ServiceNow app that uses an LLM to suggest a category, priority and summary for IT tickets, and sends urgent or uncertain ones to a person for approval. The AI only suggests: it doesn't change the ticket's own Priority field.

**Tested on 50 tickets, with the answer key committed before the run:**
- 88% of categories correct (44 of 50)
- All 24 urgent tickets sent to human review
- 2.3 seconds median per LLM call
- Known weakness: exact priority matched on 66%, and most misses were one level too urgent

![A triaged ticket waiting for human review](screenshots/01-triaged-ticket-form.png)

**Built with:** ServiceNow (Script Includes, Business Rules, Flow Designer), JavaScript, REST, Ollama Cloud (gpt-oss:120b), on a personal developer instance

## How it works

1. A user creates an **AI Ticket** (custom table extending Task).
2. An **async business rule** fires on insert and calls the **OllamaTriage** Script Include.
3. The Script Include makes an outbound REST call to Ollama Cloud (`/api/chat`, JSON mode) and asks for `category`, `priority`, `summary` and `confidence`. It logs the start and end of the call and stores the wait in seconds in `ai_latency`.
4. The response is **validated** (allowed category list, priority 1-4, non-empty summary, confidence 0-1) before anything is written to the record.
5. Tickets with priority 1-2 or confidence below 0.7 are set to `needs_review`. A **Flow Designer** flow asks a human to approve the AI triage, then sets `approved` or `rejected`.
6. A **before-update business rule** blocks approval if the AI category or summary is missing.
7. An **onLoad client script** makes the AI fields read-only and shows a banner when review is needed or triage failed.

![The AI triage review flow in Flow Designer](screenshots/03-approval-flow.png)

## Components

| Type | Name | File |
|---|---|---|
| Script Include | OllamaTriage | `script-includes/OllamaTriage.js` |
| Business Rule (async, insert) | AI triage on insert | `business-rules/ai_triage_on_insert.js` |
| Business Rule (before, update) | Block approval of incomplete AI triage | `business-rules/block_incomplete_approval.js` |
| Client Script (onLoad) | AI fields read-only | `client-scripts/ai_fields_readonly.js` |
| Flow | AI triage review | screenshots only |
| Field (decimal) | AI Latency (s), `ai_latency` | timing only, not used for routing |
| Evaluation set and scripts | 50 tickets, answer key, scoring | `eval/` |

The API key lives in a private system property (`<scope>.ollama_api_key`) and is never stored in this repo.

## Guardrails

- The model must return JSON; anything else is caught and logged with status `error`.
- Every field is checked against an allow-list or range before it touches the record.
- Urgent or low-confidence results always go to a human.
- Approval is refused if the AI output is incomplete.

![The before-update rule blocking approval of a ticket with no AI summary](screenshots/05-guardrail-error.png)

I tested the approval flow on two tickets: approving one set AI Status to `approved`, and rejecting the other set it to `rejected`.

**Known limitation:** AI Status can still be edited on the form, so a user with edit access could set `approved` without the approval flow. The fix is to make the business rule require an approved approval record.

## What broke while building it

- **Scoped background script couldn't create columns or properties.** Creating `sys_dictionary` and `sys_properties` records from a background script running in the app scope failed with a cross-scope access policy error. Fix: run the setup script in global scope and set `sys_scope` on each record explicitly, so everything still belongs to the app.
- **AI fields didn't show on the form.** The form layout had a `.split` element where ServiceNow expects `.begin_split`, and the form was cached. Fix: correct the element name and flush the form cache (`gs.cacheFlush('syscache_realform')`).
- **New list columns were ignored.** The list layout saved fine but the list kept the old columns until a full cache flush (`/cache.do`).
- **The read-only client script blocked the manual guardrail test.** My manual test was to clear the AI Summary on the form and set the status to approved, but the onLoad script makes AI Summary read-only. Fix for testing: clear the summary with a background script, then try to approve on the form. The before-update rule blocked it as designed (see `05-guardrail-error.png`), and the record was restored afterwards.
- **Rejecting an approval needs a comment.** ServiceNow refuses a rejection with "Comments are required when rejecting an approval", so the flow test added a short comment before pressing Reject.
- **Flow Designer UI quirks.** An upgrade banner covered the New button until it was dismissed, and the Table and condition pickers only opened when clicking the field wrapper, not the label.

The scripts in this repo use `SCOPE` as a placeholder. On the instance it was built on, the scope is `x_2347405_ai_ticke`.

## Evaluation: 50 tickets

### Method

- **Same system throughout.** The app, prompt, model (`gpt-oss:120b`) and approval rules (priority 1-2 or confidence below 0.7 goes to review) were not changed. The only change was timing: the Script Include logs the start and end of each LLM call and the business rule stores the wait in `ai_latency`. Routing does not use it.
- **Labeling rules first.** `eval/RUBRIC.md` defines priorities 1-4 and the category conventions before any ticket was labeled.
- **Tickets.** `eval/tickets.csv` has 50 tickets covering all 7 categories (Pharmacy Systems 8, the others 7 each) and all 4 priorities (P1 11, P2 13, P3 14, P4 12). 14 are tricky: 6 vague ("Error", "printer", "access") and 8 misleading (the wording points to the wrong category or priority, such as a ransomware report titled "Files on shared drive being renamed").
- **Answer key before running.** `eval/answer_key.csv` was committed before any ticket was sent to the model, so the labels could not be adjusted to match the output.
- **Who labeled them.** The 50 tickets and their labels were drafted with an AI assistant following `eval/RUBRIC.md` and committed before the run. I then checked all 50 labels against the rubric and kept them unchanged.
- **One run, reported as is.** `eval/insert_tickets.js` inserted all 50 tickets once. The output is in `eval/results.csv` and the scoring in `eval/score.py` and `eval/summary.json`. The prompt was not tuned afterwards. Any prompt change should be tested on new tickets, not these.

The model never saw the rubric. The prompt only says "1 = many users or patient-facing systems down, 4 = cosmetic or single-user request" and lists the category names, so this measures how well that short prompt matches a stricter human rubric.

### Results

| Measure | Result |
|---|---|
| Category matches the key | 44 / 50 (88%) |
| Priority matches the key | 33 / 50 (66%) |
| Both match | 28 / 50 (56%) |
| Priority within one level | 50 / 50 |
| Errors (bad JSON, failed call) | 0 / 50 |
| Median LLM call time | 2.28 s (min 1.07, p90 2.70, max 3.07) |
| Urgent tickets (key P1-2) marked routine (P3-4) | 0 / 24 |
| Sent to review | 32 / 50 |
| Low-confidence rule (below 0.7) fired | 1 / 50 (EVAL-08, "Error", 0.62) |
| Wrong triages routed to review | 17 / 22 |

![The first test tickets with the AI results and the seconds each call took](screenshots/06-eval-ticket-list-latency.png)

Priority, key (rows) against AI (columns):

| Key \ AI | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| P1 | 10 | 1 | 0 | 0 |
| P2 | 4 | 9 | 0 | 0 |
| P3 | 0 | 7 | 5 | 2 |
| P4 | 0 | 0 | 3 | 9 |

Tricky tickets did worse than plain ones: category 11/14 against 33/36, priority 8/14 against 25/36.

The time is the wait for the Ollama call only. It does not include the time the ticket waits in the async queue before the business rule runs.

### What the numbers mean

**Safety held.** None of the 24 urgent tickets was marked routine, so none skipped review. The one urgent ticket the model rated too low (EVAL-25, a burning smell from a UPS, key P1, AI P2) still went to review.

**The model leans urgent.** 14 of the 17 priority mistakes are one level too high. Seven P3 tickets were rated P2, such as slow Wi-Fi in one meeting room, an echo on one person's Teams calls and a missing report column. The prompt only defines the two ends of the scale, and the model reads "a team is affected" or "pharmacy" as urgent. That is the safe direction for this app, but it means more review work: 32 of 50 tickets went to review, while the key has 24 urgent ones, and 15 of the 32 reviewed triages were already correct.

**Review coverage is real but partly circular.** 17 of the 22 wrong triages were routed to review. 16 of those went because the AI itself gave P1 or P2, and only one because of low confidence. For 7 of them the mistake was the reason they went to review: a P3 ticket rated P2 is both wrong and sent to a human. This counts routing, not the reviewer's decision. The tickets were not approved or rejected for this test, because I had checked every label in the answer key and would not be a fair test of whether a reviewer spots the mistake.

**The 5 mistakes review missed are all low-stakes.** EVAL-09, 18 and 24 are one level apart between P3 and P4. EVAL-32 (training request, filed under Ordering & Inventory instead of Other) and EVAL-47 (laptop disposal, Hardware instead of Other) are category mismatches on P3-P4 tickets.

**Confidence barely moves.** Every result except EVAL-08 had confidence 0.85 or higher, including vague tickets like "access" (0.94), "internet slow" (0.92) and "printer" (0.85). The model's self-reported confidence did not separate the vague tickets from the clear ones, so the 0.7 rule catches almost nothing on its own. In practice the priority rule does the routing.

**Category mistakes follow the rubric's conventions.** 4 of the 6 are tickets the rubric files under Other or Network that the model filed under the affected system: ransomware on a shared drive as Network instead of Other (EVAL-28), a phishing click as Access & Accounts instead of Other (EVAL-22), a server room air conditioning failure as Hardware instead of Other (EVAL-14), and label printing blocked by a firewall change as Pharmacy Systems instead of Network (EVAL-36). The prompt gives no category definitions, so these are defensible readings. Adding the rubric's rules to the prompt is the obvious next step, tested on a new set of tickets.

Running this test created 50 tickets and 32 approval requests on the instance. Their correlation ID starts with `EVAL-`, so they can be filtered out or deleted.

## Screenshots

- [`01-triaged-ticket-form.png`](screenshots/01-triaged-ticket-form.png): a ticket after AI triage
- [`02-ticket-list-ai-columns.png`](screenshots/02-ticket-list-ai-columns.png): the ticket list with the AI columns
- [`03-approval-flow.png`](screenshots/03-approval-flow.png): the "AI triage review" flow
- [`04-my-approvals.png`](screenshots/04-my-approvals.png): approvals waiting for review
- [`05-guardrail-error.png`](screenshots/05-guardrail-error.png): the before-update rule blocking an incomplete approval
- [`06-eval-ticket-list-latency.png`](screenshots/06-eval-ticket-list-latency.png): the test tickets with the AI Latency column (first 15 of 50)
- [`07-eval-wrong-category.png`](screenshots/07-eval-wrong-category.png): a ticket the AI got wrong. The answer key files ransomware (EVAL-28) under Other, the AI chose Network. It still rated it P1, so it went to review. (The form's own Priority field is the standard Task field, not the AI's.)
