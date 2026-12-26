# Repair agent: a tenant describes a problem and gets the landlord's own professional at once

**Live link:** https://guesty-home-task.vercel.app
**Full AI chat history:** attached to the submission email

**The three lines**
1. Why this first: 5 of 15 incidents had a slow or unreachable landlord or professional, and they cost 6,950 of 11,030 ILS (63%); in 4 of them the tenant hired someone alone and the landlord paid. An agent that answers the tenant at once with the landlord's own professional does not need the landlord to be available.
2. What I left out: reading the rental contract (who pays), real alerts and Google Drive sync for the landlord, sending the photo automatically, accounts and shared storage, price checks and repeat-fault detection.
3. Where it still fails: landlord and tenant must use the same browser, the photo is not attached to the WhatsApp message, the providers are demo entries with dummy phones, and it was not tested with real tenants or on a wide set of messy messages.

## 1. The problem I chose
When something breaks and the landlord (or the landlord's professional) cannot be reached, the tenant hires someone alone and the landlord pays whatever it costs.
Evidence from the log: 5 of 15 incidents (#1, 5, 7, 13, 15) had a slow or unreachable landlord or professional. They are 6,950 of 11,030 ILS (63% of the money) and 9 of 26.5 hours (34% of the time). In 4 of them (#1, 7, 13, 15; 4,550 ILS) the tenant ordered the repair himself.

## 2. Why this first
- It is the largest share of the money in the log (63%), and it does not need the landlord to be awake or available.
- Riskiest assumption: tenants will write to an agent instead of straight to the landlord, and landlords will do a one-time setup of their providers.
- My assumption about the 2 incidents where the landlord paid for a tenant's job (#4, #11; 630 ILS): the contract was not at hand for both sides when the problem came up and the pressure was on. This is planned as phase 2 and is not built.
- Ruled out for now: recurring-fault detection (3 of 15, needs history per apartment) and price checking (3 of 15).

## 3. What I built
The system as designed, and what is really in the prototype:

| Part of the design | In the prototype | Why |
|---|---|---|
| Tenant describes the problem in their own words, in a chat | Built | The core of the idea |
| Agent finds the right trade | Built: 19 trades, keyword rules in code first, the model only when the rules point to zero or several trades | Anything that must be correct stays in code |
| Agent asks for details and a photo so the professional comes prepared | Built: one question per trade (location, model number...), photo asked twice, then the flow goes on without it | 5 of 15 incidents lost days to vague reports and missing part or model |
| Agent gives the landlord's professional for that trade | Built: name, phone, call button, WhatsApp link with a ready message | |
| The tenant's photo goes inside the WhatsApp link | Not built: the message says a photo will follow and the tenant is told to add it in the WhatsApp chat | A WhatsApp link can carry text only, not a file |
| Follow-up: did the professional come and fix it, and if not, why | Built: buttons with a fixed list of reasons; "did not answer" or "not available" offers the next provider of that trade | Reasons are picked from a list, the model does not interpret them |
| Landlord enters providers once (name, phone, trade, examples) | Built: editable table, CSV template download and upload, parsed and validated in code. Starts with simulated data: one demo provider per trade with a dummy phone number | Lets a tester use the chat at once and see that the flow works |
| Issue-to-trade mapping from research | Built: trades and example issues come from my research on common repair issues in Israeli rentals (trades ranked by review volume on Midrag, a home-services rating site; this is a proxy for demand in all homes, not a count for rentals) | |
| Licensed trades | Built: electricity, gas and pest control are separate trades and the model is told never to send them to a handyman; a gas report also shows a safety message | The law requires a licensed professional for these |
| Log of every report for the landlord | Demonstration only: a table on the landlord screen with a CSV download; unsolved reports are red | Writing to the landlord's Google Drive needs a connection to the landlord's Google account, which did not fit in the time |
| Email alert to the landlord when the agent finds no solution | Not built: the red row is the alert | Same reason |
| Unclear message | Built: unclear once = the agent asks again; unclear twice = feedback to the tenant and a red row | |
| Contract upload, telling the tenant when the repair is their job, with the clause | Not built (phase 2) | |

- Plain code: the list of trades and keywords (English and Hebrew), the landlord's examples, the whole conversation flow, provider lookup, phone to WhatsApp format, CSV parsing and validation, the log.
- The model: picks one trade id from the fixed list and says if it is confident. Its answer is validated; anything else counts as "unclear". The tenant's text is passed as data, not as instructions.

## 4. How I checked it
- Keyword rules on the 15 tenant messages from the log (`node scripts/test-match.ts`): 12 of 15 assigned by rule, all 12 correct, 3 sent to the model because they match two trades (#5 water from neighbor, #6 washing machine tap, #10 leaking boiler).
- Rules + model against the live site (`node scripts/test-model.ts https://guesty-home-task.vercel.app`): 18 messages (clear, vague, nonsense, typos, Hebrew, a request to send a handyman for an electrical fault, an instruction hidden in the text): 18 of 18 passed.
- One thing the model got wrong and how I caught it: on the first test run it answered an English message in Hebrew and asked a question instead of choosing a trade in 2 clear cases (10 of 12 passed). The test showed it; the prompt was fixed and the test rerun.
- One thing the rules got wrong: the first version sent #5 (water through the ceiling) to the building committee only; the test showed it and the keywords were changed so this case goes to the model.
- Edge cases handled: "lock" does not match inside "blocked"; no provider for a trade, or no second provider = red row; no photo after two requests = the flow continues.
- Browser walk-throughs: full flow on the built site (report, details, not fixed, professional did not answer, red row in the landlord log); photo flow (no photo at all, photo on the second request); a model-routed report on the live link.

## 5. What I left out, on purpose
- Contract upload and tenant-responsibility answers (phase 2).
- Google Drive sync and email alerts: shown as a CSV download and a red row only (see the table above).
- Sending the photo to the professional automatically.
- Accounts and a server database: data is saved in the browser, so landlord and tenant must use the same browser in this prototype.
- A wider test of the model on common and less common failures (more typos, unclear writing, no image, mixed languages). I planned it as the next stage and did not do it for lack of time.

## 6. What I'd do next
- The wider test above, then contract upload with the clause quoted to the tenant, real alerts to the landlord, the log in the landlord's Drive, and shared storage so tenant and landlord use different phones.
- A better visual design for the interface. With more time I would also have chosen a more fitting design style.
- Learn from real users: do tenants use the chat at night and on weekends, and do the landlord's providers answer WhatsApp from an unknown tenant.

## Limits
Tested on the 15 log messages, 18 extra messages and a few browser walk-throughs only, not with real tenants or landlords. Providers are demo entries with dummy phones. The research ranks trades by review counts on one site, which is indirect evidence. The agent routes to a professional; it does not judge urgency, price or who should pay.
