# PartPulse V2 — Research and Pilot Plan

**Current version:** [Competitive intelligence and engineering strategy](COMPETITIVE_ANALYSIS_V2.md), including the V2 optimizer, competitive evidence, tests, scenarios and pilot. The background below is the original V1 research preserved for local context; use V2 descriptions and test count in current submissions.

# PartPulse — Research, Product Strategy & Pilot Plan
**Team AGASTRA • Junction 2027 • Problem 2 • 18 December 2026**

## 1. Competition intelligence
Junction 2027 is the official hackathon of Advantage Vidarbha 2027, organized by Association for Industrial Development (AID), Nagpur. Round 1 is an online build/elimination round; the best 50 teams are shortlisted. Round 2 is a Metro Buildathon scheduled for 25 December 2026. Top 35–40 teams move to the 24-hour Grand Finale on 9–10 January 2027. Winners are to be presented at Advantage Vidarbha 2027 (12–14 February). Team size 2–4; total prize pool ₹1,75,000. The public organizer announcement specifies that a PPT or PDF alone is insufficient and reviews are first-come, first-served. Submission closes 19 December, 5 PM IST. Submit early. Published details are organizer-dependent; no official evaluation weights have been located.

The organizer's form requires: project title, description, selected problem, GitHub repository URL, publicly accessible video URL (Drive/YouTube), live demo URL, project explanation, additional notes.

**Strategy:** Demonstrable end-to-end state changes matter more than numerous unimplemented features. Prioritize local problem alignment, safety, low-friction onboarding, reliable public demo, honest limitations, reproducible tests, measurable outcome, and an executable pilot plan. No guarantee of selection.

## 2. Local context and why this matters
The Maharashtra Directorate of Industries' 2024 Nagpur industrial snapshot reports 15 industrial areas across about 6,209.6 hectares and 2,847 units. It also reports 185,244 Udyam-registered MSMEs district-wide as of 31 March 2024; this is **not** a count of factories eligible for PartPulse. It identifies Hingna MIDC, Butibori MIDC, MIHAN SEZ, Kalmeshwar and several industrial clusters. The Hingna MIDC association and Butibori Manufacturers Association provide plausible channels for recruiting a pilot, not confirmed partnerships.

Operations research literature explains the trade-off: stocking every replacement part is costly and some parts become obsolete; missing spare parts can cause emergency purchases and costly maintenance delay. Local pooling is a hypothesis to reduce search delays while maintaining necessary safety stock, not a reason for any plant to remove critical spares.

### Existing workflow
Machine fails → maintenance identifies a part → checks ERP/paper bins → calls known dealers/OEM → waits for quote/quantity verification → arranges PO/collection → installs and restarts.
Key delays: unreliable inventory data; non-standard part descriptions; uncertainty about fit and condition; phone calls across suppliers; procurement approvals; dispatch coordination.

### Primary stakeholders
- Maintenance engineering: part identity/specification, urgency and safe installation.
- Stores and procurement: reliable stock, supplier identity, purchase approvals and traceability.
- Factory peers: discretion over what spare stock they can safely spare; ability to decline.
- Dealers and repair shops: discoverable stock and qualified demand.
- Industrial associations: trusted introduction, governance and participation.
- Logistics provider: pickup and delivery confirmation, when integrated in a later pilot.

## 3. Competitive landscape
| Product | Publicly described emphasis | PartPulse design hypothesis |
|---|---|---|
| mjValuemart (mjunction) | Nationwide marketplace for surplus, unused genuine maintenance/repair/operations (MRO) spares | Prioritize urgent availability and recovery workflow in a compact geography |
| SPARETECH | MRO material master quality, sourcing, supplier visibility; surplus-selling services | Offer a lightweight no-ERP entry point for cluster-local SMEs and a confirmation timeline |
| Partium | Spare-parts discovery, procurement data, internal pooling and inventory optimization | Focus on shared local suppliers, rapid confirmation and outcome tracking |
| Existing calls/WhatsApp | Familiar, informal discovery | Provide a structured request, part details, freshness, stock reservation, traceable state and measured pilot |
These are differences in proposed positioning, not claims that competitors lack a capability. Product pages validate demand but do not prove customer outcomes or that this market niche is uncontested.

## 4. Product thesis
**PartPulse — Industrial Emergency Parts Network.**
A time-to-recovery coordination layer, not another generic shopping catalogue. Rank available local stock by fit-related evidence, inventory freshness, quantity and estimated ETA. Let the owner confirm before committing units. Track handoff from request to recovery and estimate potential sourcing-related avoided downtime. Import spreadsheets and manually digitize records so small stores do not need expensive integrations before joining.

### Value proposition
- Buyers: one query instead of calling each supplier independently; transparent alternatives and confirmation.
- Suppliers: visibility for spare inventory and time-sensitive qualified demand.
- Region: hypothesis of shorter stoppages, higher inventory utilization and stronger industrial resilience.

### Key product constraints
1. No automatic substitute or installation approval. An apparent match can differ in seal, clearance, voltage, type, material or tolerances.
2. Freshness is a useful signal, not proof. Ask supplier to physically confirm and reserve.
3. Factories share only chosen spare quantities, not sensitive production schedules or entire inventories.
4. Unverified, stale or used stock must be handled cautiously. A real pilot needs manufacturer/OEM specifications, condition records and traceability.
5. Some purchases require approved vendors and documented procurement. Preserve that process; do not bypass it.

## 5. Implemented technical architecture
Static frontend with native HTML/CSS/JavaScript modules, browser localStorage, and functional state machine. No keys or dependencies. Uses independent simulated buyer and supplier personas in one browser, with seeded 24 listings from six fictional suppliers in five zones.
- Search normalizes full part code, computes exact match versus token/prefix candidate match, filters category, then ranks.
- Eligibility gate: exact part code, sufficient units, new condition, fresh stock, and simulated supplier verification.
- Ranking: exact 100 base points (candidate prefix 48, keyword score up to 55); quantity +20 or −40; verified +8; freshness +12 / 0 / −15; estimated ETA penalty (minutes/8). Eligible listings sorted first. This heuristic is transparent, not trained AI.
- Fresh <=120 min; reconfirm 121–1440 min; stale >1440 min. Real thresholds should be tuned with suppliers.
- ETA = 8 min handling + 2.4 min per simulated zone-distance km rounded + 15 min reconfirmation when stock not fresh. This is **not** actual routing or a service promise.
- CSV header aliases, quoted-value parsing, validation and row-level error skipping; manual record creation and update.
- Workflow: awaiting confirmation → reserved → dispatching → delivered → recovered; reserved can be cancelled and quantity restored; insufficient stock prevents reservation.
- SOS demo records visible in supplier inbox. No real messaging.
- Impact: max(0, baseline sourcing hours − estimated ETA hours) × user-selected downtime cost per hour.

## 6. Scenario and verified behavior
Demo scenario: 2 × 6205-2RS bearing for a Hingna factory, assumed usual sourcing time 24 h, assumed cost ₹15,000/h. Initial data includes exact fresh stock and near-code alternatives. Test shows top result ETA estimate 13 min, quantity 8, local zone. Request supplier confirmation; reserve 2 → stock falls to 6. Mark dispatching/delivered; buyer confirms recovery. Dashboard reports ~23.8 potential hours avoided and ₹356,750 potential cost avoided. These are arithmetic outputs of assumptions, not field outcomes; do not claim a 99% real-world improvement.

Automated regression tests cover normalized matching, stale/insufficient/candidate handling, no match, CSV errors, one-time reserve/cancel, state machine, sequential competing request stock and longer-code exact-match safety. Browser walkthrough verified status changes, stock decrement, recovery metrics and two-row CSV import.

## 7. Pilot: Hingna first, then Butibori/MIHAN
**Phase 0, 1 week — validate**
Interview 5 maintenance leads, 5 stores/procurement leads, 3 dealers/repair businesses. Ask about actual urgent part searches, usual time, recurring categories, input format, stock sharing limits, approved procurement workflows, and acceptable confirmation response times. Do not fabricate interviews. Request written consent to use pilot records.

**Phase 1, 2–4 weeks — closed pilot**
Recruit 10–15 willing organizations in one cluster through association introductions. Start with commonly used non-safety-critical spares like bearings, belts and sensors, reviewed by engineers. Pilot staff normalize 100–300 owner-approved listings, designate one contact per supplier, define refresh interval and opt-in alerts. Allow supplier to decline or withhold protected stock.

**Phase 2, 4–8 weeks — operational trial**
Log actual timestamps for request creation, first confirmed match, reservation, pickup, delivery, installation, and reported recovery. Practice test scenarios first, then accepted genuine requests. Compare to each factory's historical or contemporaneous sourcing baseline; stratify by category/urgency. Track errors and no-match requests rather than suppressing them. Use medians and sample sizes, not only best cases.

**Phase 3, after validation**
Extend to Butibori and MIHAN, then expand Vidarbha. Add server-backed availability, organization accounts, transactional reservation/idempotency, scoped access, verified messaging, purchase-order link, inventory sync, routing and signed handoffs. Add OCR for photographed stock ledgers and multilingual interfaces only after benchmarked accuracy/human review.

### Success measures (targets are pilot hypotheses, not achievements)
| Metric | Definition | Initial pilot ambition |
|---|---|---|
| Time to confirmed match | Median(time supplier confirms – request time) | 30 minutes or less for successful local urgent requests |
| Time to delivery | Median(delivery – request) | 120 minutes or less for successful in-cluster requests |
| Fulfilment rate | Confirmed and delivered requests / all eligible requests | ≥60%, category-dependent |
| Safe-match rate | Delivered parts approved by qualified buyer engineer / delivered | 100% target; investigate every mismatch |
| Freshness | Visible stock records updated within policy period / all visible records | ≥80% |
| Participation | Organizations supplying/querying weekly | ≥10 in first cluster |
| Potential benefit | Baseline sourcing time minus actual local sourcing duration, multiplied by buyer-defined hourly cost | Report medians and ranges, not promised ROI |
Customer-reported restart time requires independent installation/repair duration tracking. Avoid equating delivery with successful repair.

## 8. Business model hypothesis
Freemium entry for small suppliers; optional paid organization dashboards, alerts, ERP/CMMS integration and audit/export; optional transparent fulfilment service fee where mutually agreed. Validate willingness to pay with interviews and measured savings. Do not claim revenue. Avoid charging during an experimental pilot until participation and value are clear. Network effects: more willing, fresh suppliers improve discovery; more maintenance requests improve supplier incentives. Guard against stock shielding, overstatement and cold-start.

## 9. Production system blueprint
- Buyer, supplier and operator role-based accounts; verify business identities with consent and applicable process.
- Central transactional SQL data model: Organization, Site, OwnerVerifiedListing, CanonicalPart, StockBatch, StockEvent, Request, MatchCandidate, Reservation, Shipment, StatusEvent, PilotMetric.
- Use server-side validation, atomic row-level availability update, transaction and idempotency keys; TTL/expiry and cancellation release.
- Search index on normalized identifiers/category/specs; candidate ranking can add edit-distance, retrieval embeddings or manufacturer cross-reference, only with technician confirmation.
- Data permission: owner controls visible fields and shareable stock; no production secrets or confidential files in public demo.
- Alerts: opt-in WhatsApp/SMS/email, delivery receipt and escalation; no spam.
- Route ETA from approved route provider after authentic supplier location and dispatch readiness. Require approval before real dispatch.
- Secure access and audit: tenant boundaries, authorization on every operation, timestamped status history, rate limits, encrypted transport, backup, monitoring, data retention.
- Quality: false match test set, import duplicate handling, transaction concurrency, negative stock prevention, usability testing in Hindi/Marathi and low-bandwidth contexts.

## 10. Sources (accessed 18 Dec 2026)
1. AID, official Junction 2027 site: https://junction2027.aidnagpur.in/
2. Official Polyground event page: https://polyground.app/events/junction2027
3. AID organizer announcement / Round 1 submission process: https://in.linkedin.com/company/aidnagpur (Round 1 announcement, retrieved 18 Dec 2026).
4. Directorate of Industries, Maharashtra, IGNITE MH booklet 2024, page 31: https://industry.maharashtra.gov.in/sites/default/files/2025-09/ignite-mh-booklet_2024.pdf#page=31
5. MIDC Industries Association Hingna: https://www.mianagpur.co.in/about-us
6. Butibori Manufacturers Association: https://bmaassociation.com/contact-us/
7. Zhu, van Jaarsveld, Dekker (2022). Critical project planning and spare parts inventory management in shutdown maintenance. Reliability Engineering & System Safety, 219, 108197. https://doi.org/10.1016/j.ress.2021.108197
8. Stockout risk estimation and expediting for repairable spare parts. Computers & Operations Research, 138, 105562. https://doi.org/10.1016/j.cor.2021.105562
9. mjValuemart, about: https://www.mjvaluemart.com/about-us
10. SPARETECH, MRO sourcing: https://sparetech.io/mro-procurement
11. SPARETECH, surplus: https://sparetech.io/product/surplus-seller
12. Partium, MRO: https://www.partium.io/solutions/mro
13. Partium, procurement: https://www.partium.io/solutions/procurement
