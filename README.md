# PartPulse — Industrial Emergency Recovery Intelligence
**Team AGASTRA · Junction 2027 · Problem 2: The Missing Spare Part**

**Live prototype:** https://partpulse-agastra.unitedpopcorn8.chatgpt.site

PartPulse is a working recovery-control prototype for Nagpur's industrial network. It goes beyond searching one supplier: an explainable optimizer allocates the **entire required quantity** across qualified suppliers, under an explicit delivery deadline, minimizing modeled parts + transport + downtime cost. If a supplier declines before dispatch, the plan rolls back previously held stock and replans without that supplier. The line cannot be marked recovered until every allocation is delivered and a technician verification step is completed.

## 90-second judge walkthrough
1. Open the live prototype, select **Reset demo** if you have used it before. Click **Run deadline rescue**.
2. Hingna factory needs **10 × 6205-2RS**, with a 30-minute deadline and ₹15,000/hour assumed downtime cost.
3. The proposed allocation is 8 + 2 units from two simulated nearby suppliers; the combined parallel ETA is 13 minutes and modeled cost ₹7,790. The individual full-stock supplier is estimated at 37 minutes and ₹13,380, missing the deadline.
4. Click **Open recovery plan**. Verify each supplier's physical stock separately. The dispatch gate unlocks only after 10/10 units are held.
5. Dispatch all pickups; mark both deliveries. At 8/10 delivered, recovery remains unavailable. Confirm simulated line restoration only after 10/10 delivered.
6. Impact analytics and incident JSON export show the modeled impact and timestamped local event history.
7. Reset and repeat, but hold the first leg then decline the second; watch stock release and replan. Try **Network capacity rescue** (20 units, no individual supplier has sufficient quantity) and **Shortage escalation** (30 units, only 27 qualified units).

All industrial identities, stock, verification status, distances, prices and ETAs are **fictional**. No real messages, orders, deliveries, payments or restart events occur. All analytics are estimates, not field outcomes. The demo does not assert engineering suitability before human verification.

## Run locally — no accounts, keys or dependencies
```sh
python -m http.server 8000 --directory dist
```
Open http://localhost:8000. Use one browser tab at a time; the prototype persists locally and is not a multi-user backend. Opening the HTML directly with file:// may fail due to module loading.

Node.js 18+:
```sh
node --test tests/*.test.mjs
```
30 passing regression tests in the development environment, including 27 bounded cases independently compared with a brute-force allocation oracle. Use a fresh seed when testing after a long session.

## Algorithm
For eligible supplier lots, require exact normalized part code and required specification, new condition, known positive price, valid free quantity, fresh timestamp (≤120 minutes) and simulated supplier verification. Treat related code and stale/used/unverified stock as **not eligible**. Require explicit human check of engineering compatibility before reservation.

For every nonempty subset of eligible suppliers (at most 2^6−1 = 63 in this six-supplier demo), discard insufficient capacity. Each selected supplier receives at least one required unit, then remaining quantities are allocated by cheapest unit price, respecting lot capacities. With independent concurrent pickups, modeled complete arrival is max(supplier ETA). Fixed transport cost is ₹100 + ₹15 × estimated distance km per supplier. Feasible plans meet the user-entered deadline; minimize parts cost + transport estimate + hourly downtime rate × complete-arrival hours. Ties prefer earlier arrival and fewer suppliers. This is exact for the stated small-network model; the real-world multi-stop routing problem is different.

## Implemented modules
- `dist/planner.mjs`: bounded subset optimizer, eligibility audit, incident lifecycle, holds, rollback, delivery/recovery barrier and impact.
- `dist/planner-ui.mjs`: scenario lab, editable constraints, comparisons, incident control room, audit export.
- `dist/engine.mjs`: original exact/candidate matching, CSV validation, deduplication, stock updates, single-supplier state machine.
- `dist/app.mjs`: application views, actions, browser storage and demo inbox.
- `dist/index.html`, `dist/style.css`: responsive, no-key UI.
- `tests/*.test.mjs`: engine and optimizer tests.
- `samples/import-stock.csv`: import template.
- `docs/`: research and pilot strategy, competitive analysis, submission text, test report.

## Production roadmap
Pilot with 10–15 consented Hingna MIDC businesses and test the algorithm against real confirmed stock/dispatch data. Add verified organization accounts, permission-controlled server API, transactional SQL stock reservations and idempotency, supplier-response timeouts, actual routes/transport capacity, opt-in communications, procurement approval, and audit governance before using it operationally. For large supplier networks, replace exhaustive subset enumeration with bounded mixed-integer optimization or pruned search. Don't treat demo ETA as a delivery guarantee. The prototype is deliberately lightweight to prioritize a working and reproducible Round 1 experience.
