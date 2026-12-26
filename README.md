# Repair agent: a tenant describes a problem and gets the landlord's own professional at once

**Live link:** https://guesty-home-task.vercel.app
**Full AI chat history:** attached to the submission email

## 1. The problem I chose
When something breaks and the landlord (or the landlord's professional) cannot be reached, the tenant hires someone alone and the landlord pays whatever it costs.
Evidence from the log: 5 of 15 incidents (#1, 5, 7, 13, 15) had a slow or unreachable landlord or professional. They are 6,950 of 11,030 ILS (63% of the money) and 9 of 26.5 hours (34% of the time). In 4 of them (#1, 7, 13, 15; 4,550 ILS) the tenant ordered the repair himself.

## 2. Why this first
- It is the largest share of the money in the log (63%), and it does not need the landlord to be awake or available.
- Riskiest assumption: tenants will write to an agent instead of straight to the landlord, and landlords will do a one-time setup of their providers.
- My assumption about the 2 incidents where the landlord paid for a tenant's job (#4, #11; 630 ILS): the contract was not at hand when the problem came up. This is planned as phase 2 and is not built.
- Ruled out for now: recurring-fault detection (3 of 15, needs history per apartment) and price checking (3 of 15).

## 3. What I built
- Tenant chat: the tenant describes the problem, the agent asks one question the professional needs (location / model number / photo), then shows the landlord's provider for that trade with a ready WhatsApp message and a call button. Then it asks "was it fixed?" and, if not, why (fixed list of reasons).
- Landlord screen: provider list (name, phone, trade, examples) editable in a table or by CSV template download/upload, and the incident log with a CSV download. Reports the agent could not solve are red.
- Plain code: the fixed list of 8 trades, keyword rules (English and Hebrew) plus the landlord's examples, the whole conversation flow, provider lookup, phone to WhatsApp format, CSV parsing and validation, the log.
- The model: only when the keyword rules point to zero or to more than one trade. It must pick one trade id from the fixed list and say if it is confident; anything else counts as "unclear". Unclear once = ask the tenant again; unclear twice = red row for the landlord.

## 4. How I checked it
- Test cases: `node scripts/test-match.ts` runs the keyword rules on the 15 tenant messages from the log: 13 of 15 assigned by rule, all 13 correct, 2 sent to the model (#5 water from neighbor, #6 washing machine tap; each matches two trades).
- One thing that went wrong and how I caught it: the first version of the rules sent #5 (water through the ceiling) to the building committee only; the test showed it, and "water" was added as a plumber keyword so the case now goes to the model.
- Edge case handled: "lock" does not match inside "blocked" (whole-word match); no provider for a trade, or a second provider is needed and there is none = red row for the landlord.
- Rules + model against the live site: `node scripts/test-model.ts https://guesty-home-task.vercel.app`, 12 new messages (clear, vague, nonsense, Hebrew, an instruction hidden in the text): 12 of 12 passed after one prompt fix. First run was 10 of 12: the model asked a question instead of choosing for a bedroom door and a heating unit, and it answered an English message in Hebrew.
- Browser walk-through on the built site (oven report, not fixed, professional did not answer): passed, red row appeared in the landlord log.

## 5. What I left out, on purpose
- Uploading the rental contract and telling the tenant when the repair is their job (phase 2).
- Email alert to the landlord and automatic sync of the log to Google Drive. The log is a CSV download and a red row on the landlord screen.
- Sending the photo to the professional automatically: a WhatsApp link cannot carry a file, so the tenant is told to add the photo in the WhatsApp chat.
- Accounts and a server database: data is saved in the browser, so the landlord and the tenant must use the same browser in this prototype.

## 6. What I'd do next
- Contract upload with the clause quoted to the tenant; real alerts to the landlord (email / WhatsApp); shared storage so tenant and landlord use different phones.
- Learn from real users: do tenants use the chat at night and on weekends, and do the landlord's providers answer WhatsApp from an unknown tenant.

## Limits
Tested on the 15 log messages (keyword rules), 12 extra messages (rules + model) and one browser walk-through only. The provider list starts with demo names and phone numbers. Trade keywords are a first list, not yet based on research.
