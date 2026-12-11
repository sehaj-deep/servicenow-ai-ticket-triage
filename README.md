# AI Ticket Triage on ServiceNow

A small scoped ServiceNow app that triages IT support tickets with an LLM (Ollama Cloud) and routes risky results to a human for approval.

Built on a personal ServiceNow developer instance.

## How it works

1. A user creates an **AI Ticket** (custom table extending Task).
2. An **async business rule** fires on insert and calls the **OllamaTriage** Script Include.
3. The Script Include makes an outbound REST call to Ollama Cloud (`/api/chat`, JSON mode) and asks for `category`, `priority`, `summary` and `confidence`.
4. The response is **validated** (allowed category list, priority 1-4, non-empty summary, confidence 0-1) before anything is written to the record.
5. Tickets with priority 1-2 or confidence below 0.7 are set to `needs_review`. A **Flow Designer** flow asks a human to approve the AI triage, then sets `approved` or `rejected`.
6. A **before-update business rule** blocks approval if the AI category or summary is missing.
7. An **onLoad client script** makes the AI fields read-only and shows a banner when review is needed or triage failed.

## Components

| Type | Name | File |
|---|---|---|
| Script Include | OllamaTriage | `script-includes/OllamaTriage.js` |
| Business Rule (async, insert) | AI triage on insert | `business-rules/ai_triage_on_insert.js` |
| Business Rule (before, update) | Block approval of incomplete AI triage | `business-rules/block_incomplete_approval.js` |
| Client Script (onLoad) | AI fields read-only | `client-scripts/ai_fields_readonly.js` |
| Flow | AI triage review | screenshots only |

The API key lives in a private system property (`<scope>.ollama_api_key`) and is never stored in this repo.

## Guardrails

- The model must return JSON; anything else is caught and logged with status `error`.
- Every field is checked against an allow-list or range before it touches the record.
- Urgent or low-confidence results always go to a human.
- Approval is refused if the AI output is incomplete.

## What broke while building it

- **Scoped background script couldn't create columns or properties.** Creating `sys_dictionary` and `sys_properties` records from a background script running in the app scope failed with a cross-scope access policy error. Fix: run the setup script in global scope and set `sys_scope` on each record explicitly, so everything still belongs to the app.
- **AI fields didn't show on the form.** The form layout had a `.split` element where ServiceNow expects `.begin_split`, and the form was cached. Fix: correct the element name and flush the form cache (`gs.cacheFlush('syscache_realform')`).
- **New list columns were ignored.** The list layout saved fine but the list kept the old columns until a full cache flush (`/cache.do`).
- **The read-only client script blocked the manual guardrail test.** The guide's test is to clear the AI Summary on the form and set the status to approved, but the onLoad script makes AI Summary read-only. Fix for testing: clear the summary with a background script, then try to approve on the form. The before-update rule blocked it as designed (see `05-guardrail-error.png`), and the record was restored afterwards.
- **Rejecting an approval needs a comment.** ServiceNow refuses a rejection with "Comments are required when rejecting an approval", so the flow test added a short comment before pressing Reject.
- **Flow Designer UI quirks.** An upgrade banner covered the New button until it was dismissed, and the Table and condition pickers only opened when clicking the field wrapper, not the label.

The scripts in this repo use `SCOPE` as a placeholder. On the instance it was built on, the scope is `x_2347405_ai_ticke`.

### Test results

Six test tickets, all triaged on the first run (model `gpt-oss:120b`):

| Ticket | AI Category | AI Priority | Confidence | AI Status |
|---|---|---|---|---|
| Prescription refill page returns 500 errors | Pharmacy Systems | 1 | 0.98 | needs_review |
| Label printer offline at Store 214 | Hardware | 2 | 0.96 | needs_review |
| Nightly inventory sync job failing | Ordering & Inventory | 2 | 0.95 | needs_review |
| Cannot log in to ordering portal | Access & Accounts | 3 | 0.96 | triaged |
| Add a user to the sales dashboard | Access & Accounts | 3 | 0.96 | triaged |
| Second monitor flickers intermittently | Hardware | 3 | 0.96 | triaged |

The approval flow was tested on the first two: approving one set AI Status to `approved`, rejecting the other set it to `rejected`.

## Screenshots

- `01-triaged-ticket-form.png`: a ticket after AI triage
- `02-ticket-list-ai-columns.png`: the ticket list with the AI columns
- `03-approval-flow.png`: the "AI triage review" flow
- `04-my-approvals.png`: approvals waiting for review
- `05-guardrail-error.png`: the before-update rule blocking an incomplete approval
