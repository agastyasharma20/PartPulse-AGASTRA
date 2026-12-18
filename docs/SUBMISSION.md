# Junction 2027 Round 1 — submission copy (PartPulse V2)
Team AGASTRA | Problem 2: The Missing Spare Part

## Project title
PartPulse — Industrial Emergency Recovery Intelligence

## Description
PartPulse is an interactive industrial recovery-control prototype that helps Nagpur factories source critical spares from nearby dealers, repair shops and factories. Unlike a single-supplier search, our explainable recovery optimizer coordinates the entire required quantity across multiple qualified suppliers, under a stated deadline, minimizing modeled part, transport and downtime costs. It guides physical confirmation, stock reservation, parallel dispatch, full-quantity delivery and engineer-confirmed recovery. If a supplier declines, held stock is returned and the system replans without that supplier. Manual stock entry, validated CSV import and a demo SOS inbox support small manufacturers with imperfect records.

## Select the problem statement
Problem 2: The Missing Spare Part

## GitHub Repo URL
REQUIRED: upload the new V2 source ZIP contents to a public GitHub repository, including README, dist, tests, samples and docs. Paste the actual repository URL; verify signed-out access. Do not paste a ZIP or ChatGPT private repo URL.

## Demo Video URL
REQUIRED: use the V2 walkthrough MP4 after publishing to Google Drive (Anyone with the link: Viewer) or YouTube (unlisted/public). Verify in a signed-out browser. Do not use the old V1 video. 

## Live demo URL
https://partpulse-agastra.unitedpopcorn8.chatgpt.site

## Explain your Project in short
A factory cannot restart if only some of the required units arrive. PartPulse searches qualified local inventory, then evaluates feasible supplier combinations to meet the full quantity and deadline. A procurement-friendly comparison includes parts, modeled transport and downtime cost. In our fictional Hingna scenario, a 10-bearing request with a 30-minute deadline is allocated as eight plus two units across two suppliers: estimated complete arrival 13 minutes versus 37 minutes for the best single-supplier option. Modeled combined cost is ₹7,790 versus ₹13,380. Each supplier must confirm physical quantity and technical compatibility, and dispatch and recovery are blocked until all required holds and deliveries are recorded. A declining supplier triggers rollback/replanning, and a genuine shortage triggers escalation rather than unsafe substitution. The prototype uses 24 fictional listings, six supplier personas, five Nagpur industrial zones and 30 automated tests.

## Any Additional notes the organising team should know
Open the live demo and click “Run deadline rescue”; then “Open recovery plan”. Verify and hold each supplier, dispatch, mark both delivered, and verify simulated line restoration. Try a supplier decline after the first hold to observe stock rollback and safe replanning; try “Network capacity rescue” and “Shortage escalation”. The project is a working no-login, browser-local demo; suppliers, inventory, verification, zone distances and costs are simulated, not real industrial records or logistics. No field savings or actual partnerships are claimed. Source includes 30 regression tests, one comparing optimization against a brute-force oracle across 27 bounded cases. The estimated ₹5,590 cost difference derives from the displayed assumptions. The proposed pilot would onboard 10–15 consenting Hingna MIDC organizations, validate real sourcing data, measure confirmed full-quantity delivery and restart times, and add transactional multi-user infrastructure ahead of broader expansion.

## Demo script (2 minutes)
- 0:00: "One missing spare part can stop an entire production line. PartPulse focuses on complete recovery, not just a search result."
- 0:12: Click **Run deadline rescue**. 10 × 6205-2RS, 30-minute limit, ₹15,000/hour illustrative downtime.
- 0:25: Scroll to optimized plan: 8 + 2 stock, 13-minute complete ETA, ₹7,790 combined modeled cost instead of ₹13,380 single supplier, which misses the deadline.
- 0:43: Open recovery plan; show proof checkbox; hold both suppliers. Point out dispatch gate.
- 1:00: Dispatch all pickups; deliver first leg; only 8/10 delivered, no restart. Deliver second, then verify recovery.
- 1:20: Show local audit and impact estimates. Say explicitly that these are simulated, not measured.
- 1:35: Explain rollback with the staged decline scenario and shortage refusal. Show CSV/manual onboarding and Hingna pilot.
- 1:55: "PartPulse: every required unit, one coordinated recovery."

## Final checklist
Deadline user-provided and organizer announced: 19 December 2026, 5 PM IST. Organizer announcement says reviews are first come, first served; submit early. Confirm all 8 fields, public source, video and live app. Open all links signed out, verify actual form submission status rather than merely saved draft. Follow any organizer AI/tool-use or disclosure rules; do not claim competitor features were copied or any real deployment was piloted. Round 2 advancement is a judge decision, not guaranteed.
