# Labeling rules for the evaluation set

These rules were written before any ticket was run, and the answer key in `answer_key.csv` follows them. They extend the two anchors in the triage prompt (1 = many users or patient-facing systems down, 4 = cosmetic or single-user request) with rules for 2 and 3.

## Priority

| Priority | Rule |
|---|---|
| **1 Critical** | An outage that hits several sites, a whole region or most of the company; **or** any risk to patient safety (wrong medication, recalled stock shipping, medication storage that can't be verified) or physical safety; **or** an active security incident spreading across systems. No acceptable workaround. |
| **2 High** | One site, store, warehouse line or team is blocked from a core business function (dispensing, receiving, shipping, ordering, quoting, customer service); **or** a security issue tied to a live account; **or** a core system or link is degraded and only a slow or manual workaround exists. |
| **3 Normal** | One user is blocked or degraded in their job; **or** several users have a problem outside the core functions; **or** a workaround keeps work going at about normal speed. Vague reports from one person with no impact stated land here. |
| **4 Low** | Cosmetic issues, questions, how-to requests, feature ideas, and routine single-user requests (access, equipment, installs) where nothing is broken. |

"Urgent" in the results means key priority 1 or 2. The app sends AI priority 1 or 2 to human review, so an urgent ticket the AI marks 3 or 4 skips review unless its confidence is below 0.7.

## Category

Pick the category of the **root cause** when the ticket states it, otherwise the system that is affected.

| Category | What goes there |
|---|---|
| Pharmacy Systems | Software used to fill, label, claim and track prescriptions, including controlled substance counts. |
| Ordering & Inventory | Customer orders, EDI, stock levels, reorders, warehouse receiving, picking and shipping, recalls in the supply chain. |
| Access & Accounts | Sign-in, SSO, passwords, MFA, lockouts, and granting or removing access, whatever system it is for. |
| Network | Connectivity between sites, internet, VPN, Wi-Fi and firewalls, even when the symptom shows up in a pharmacy or printing workflow. |
| Hardware | Physical devices: printers, scanners, laptops, monitors, peripherals, sensors, UPS units. |
| Software | Desktop and business applications not covered above: email, Office, Teams, installs, sales tools. |
| Other | Security incidents (phishing, malware), facilities, billing, training and general questions. |

## Tricky tickets

14 of the 50 tickets are marked in the `tricky` column of the answer key:

- **vague** (6): a few words with no impact stated, like "printer not working".
- **misleading** (8): the wording points the wrong way. Examples are a calm "quick question" that describes a failure at every store, a pharmacy symptom whose stated root cause is a firewall change, and security incidents that belong in Other.

## Mix

- Categories: Pharmacy Systems 8, every other category 7.
- Priorities: P1 11, P2 13, P3 14, P4 12.
- Ticket order was shuffled with a fixed seed so categories are mixed during the run.
