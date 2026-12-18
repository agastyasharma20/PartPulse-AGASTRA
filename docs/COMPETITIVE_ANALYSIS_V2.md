# Junction 2027 | Competitive intelligence and engineering strategy
**Team AGASTRA — PartPulse V2 | Research date: 18 December 2026**

## Evidence and limits
The GitHub repository search for the exact phrase "Junction 2027" returned nine repository results at the time of review, including at least one backup. Search results are not the complete list of entrants. Public readme content is evidence of what teams claim, not authenticated performance tests or private submissions. No competitor source, assets or interface were copied into PartPulse.

- GitHub search: https://github.com/search?q=%22Junction+2027%22&type=repositories
- YouTube search: https://www.youtube.com/results?search_query=Junction+2027+Nagpur+hackathon+demo — event material surfaced; no verified competitor demo found in the reviewed results.
- Event-related short: https://www.youtube.com/shorts/4oZLdGjKUJk
- Official event site: https://junction2027.aidnagpur.in/
- Submission form (user-provided): https://polyground.app/hackathons/junction2027/hub/submission

## Public project review: strongest visible Problem 2 candidates
| Repository | Publicly described capabilities | Competitive implication |
|---|---|---|
| [SpareBridge MIDC](https://github.com/AmanHatmode/sparebridge-nagpur) | NestJS ingestion with CSV, OCR and WhatsApp text parsing; exact and cross-brand candidates; Socket.IO SOS, holds, gate-pass OTP and dispatch | A basic marketplace or an SOS/stock workflow alone will not differentiate; backend and unreliable-data handling are strong propositions. |
| [Sparvia](https://github.com/ankitchamke/Sparvia) | Confirmation waves without synced inventory, scoped supplier response links, downtime-aware offer cost, evidence history | Differentiate beyond single-offer selection by optimizing full-quantity multi-supplier fulfilment under constraints. |
| [SpareSetu](https://github.com/atharva-awade/Team-Synora-Junction-2027-SpareSetu) | Rescue ladder, dealer auction, 3D twin, voice, OTP, autopilot and tests (README reports 19 unit tests) | Visual spectacle and breadth are formidable; focus on a concrete industrial recovery decision, transparent evidence and adverse scenarios. |

Do not claim that competitors lack an unreviewed feature or that PartPulse is the first in India. The observed README descriptions center on discovery, response/offer comparison or rescue ladders. The proposed independent product thesis is complete-quantity coordination under a hard deadline.

## Why Problem 2 is still the right selection
The event explicitly emphasizes imperfect stock records, urgency from request to delivery, and starting with a handful of factories. PartPulse addresses these with CSV/manual intake, strict eligibility and fresh confirmation, multi-supplier decisions, and a small cluster seed. Problem 1 needs a different municipal authority, legal parking and street-level verification pipeline. Changing problems before the submission deadline would throw away an already working prototype.

## Product logic: not another catalogue
Original V1 already had single-part matching, inventory intake, order states and scenario impact. V2 adds an original bounded discrete optimization model, requiring every unit and treating the latest concurrent arrival as the completion ETA. It shows an explicit deadline miss rather than promising an incomplete or unsafe outcome. Supplier decline triggers cancellation and restores held quantities before recomputing with that supplier excluded. No automatic substitute is used. The full-delivery gate prevents premature recovery, and timestamped incident JSON supports explanation/audit.

### Model and correctness
Let q be required units, x_i the integer allocated quantity, c_i unit price, k_s fixed pickup cost per participating supplier, t_s estimated arrival minutes, D deadline, r hourly downtime cost. Minimize sum(c_i*x_i) + sum(k_s) + r*T/60 subject to sum(x_i)=q, 0<=x_i<=available_i, each included lot meets code/specification/condition/freshness/verification checks, T=max(t_s) for chosen suppliers, T<=D.
The code enumerates all nonempty supplier subsets (at most 63 for six), excludes insufficient capacity, gives each chosen supplier one unit, and allocates remaining quantity by ascending price. For fixed subset, fixed cost and T are fixed; assigning cheapest remaining units minimizes parts cost. Compare every feasible subset, with deterministic tie breaks. Thus optimal for the stated small-network assumptions. Complexity O(2^S * L log L) approximately, bounded by the six-supplier catalog; do not scale unbounded enumeration to region-wide networks.

### Scenario experiment (not measured factory outcomes)
Assumptions: 6205-2RS bearing, specification text "25 × 52 × 15 mm • rubber seals", Hingna MIDC, local synthetic distances, ₹15,000/hour downtime and 24-hour user-entered baseline. Pickup tariff ₹100 + ₹15/km per supplier, independently parallel journeys, no installation/tax/confirmation extra time. 
| Scenario | Required / fresh eligible | Deadline | Result |
|---|---:|---:|---|
| Deadline rescue | 10 / 27 | 30 min | 8 + 2, maximum 13 min; modeled ₹7,790. Single-supplier 37 min and ₹13,380 (misses deadline). |
| Network capacity | 20 / 27 | 45 min | Multi-source 4 + 16; 37 min; modeled ₹17,500. No individual supplier has 20. |
| Shortage escalation | 30 / 27 | 45 min | Refuses incomplete plan, short three units, offers demo SOS. |
| After supplier decline | 10 / 24 eligible excluding decliner | 30 min | Previously held 8 restored; only 8 units meet deadline; safe escalation rather than false promise. |

The first case gives 24 minutes earlier modeled arrival (64.9% lower modeled sourcing ETA vs single) and ₹5,590 less modeled combined cost (41.8%). Cost decomposition: ₹4,280 parts + ₹260 pickups + ₹3,250 downtime = ₹7,790; single ₹3,850 parts + ₹280 pickup + ₹9,250 downtime = ₹13,380. The optional 24-hour baseline yields ₹356,750 potential sourcing-time cost avoided, not actual savings. Prefer the directly comparable ₹5,590 model estimate in the demo.

### Test evidence
30 passing automated tests, including original engine regression, exact-spec mismatch rejection, stale/unverified/used/unknown price rejection, deadline/capacity failure, allocation optimality across 27 small brute-force cases, price/availability changes, duplicate imported stock, stock edit guard, independent holds, no repeated hold, rollback, no overselling in sequential state, no premature dispatch/recovery, cancellation, delivery and final verification.
Browser QA completed 10/10 recovered and a separate first-hold/second-decline/replan case, plus shortage. The UI displayed 8/10 partial delivery before the full recovery gate. Actual UI screenshots were captured for the walkthrough. Measured local code timing for 1,000 planner runs across three seeded cases: 88.8 ms total in one development run (hardware/runtime dependent, not a service SLA).

## What Round 1 judges can verify 
- Genuine working deployment; no signup or API key; deterministic seeded scenarios. 
- Every plan is auditable (supplier names, stock, quantity, ETA, parts/pickup/downtime and total).
- Repeated stock operations and failure transitions are intentionally tested.
- No real operational or field-data claims; use one browser tab. No server-side auth, shared datastore, OCR, actual directions, purchase orders, messaging or real logistics.
- Reproducible source and tests. No public repository link should be submitted until the source is actually uploaded and public access verified.

## Pilot design
Recruit 10–15 willing Hingna businesses via local associations, no claimed partnerships. Interview maintenance/store/procurement staff and ask them to supply 100–300 owner-approved stock records and actual sourcing cases. Test code/spec normalization, data handling and willingness to provide rapid confirmations. Record real incident timestamps, eligible and rejected candidate count, time to confirmed full quantity, reservation/delivery/restart time, failure reasons and actual transport cost. Compare single-provider vs multi-provider decisions on matched breakdown scenarios; report sample size, medians, false-match and fulfilment rates. Do not attribute real savings until measured. Then add server-backed atomic holds, roles, scoped supplier visibility, real ETA, procurement/RFQ and notification integrations; expand to Butibori/MIHAN gradually.
