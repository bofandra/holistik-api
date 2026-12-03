# Wave D4-B — Developer handoff and cross-sprint BPJS alignment
29 November 2026 | DESIGN OVERLAY / OWNER REVIEW / NOT FROZEN. Pin source audit 1fb0dc4bc66e90cb5e531f9fcd6f2b98f25422fa. No runtime, DDL, provider wire, OpenAPI/Postman edits, main merge or production enablement. 
## 1. Verified source and conflict
Source Doc41 1,041 unique IDs /95 forms, six Wave D files 34+213+308+111+196+179, no missing/extra/duplicate. 175 unique Wave D fixture IDs (18+23+32+36+42+24), all NOT_RUN; not deduped semantically across Doc19 42, C5 and baseline 202 ETL fixtures. 20 X-FIN/X-ENT candidate packages not new field IDs.
Sources: [PRD amendment](https://docs.google.com/document/d/1FxvFMkckp_-6gdzkM78Qs5QxsSs63l0lwJe3iFmftQ8/edit), [EA v1.1](https://docs.google.com/document/d/14p1e-2KPCn93PiLLBHFqSZqiR0nn-KemI3WWX2VEabU/edit), [S16 PPTX](https://drive.google.com/file/d/1LGfTZtMtllcZZ2onOnNdbIs1Pjpaabah/view), [agent roadmap](https://drive.google.com/file/d/1Q5_6-bF22ipgvtYpjHSxtNQGKzr3PMuQ/view), [FE agent](https://drive.google.com/file/d/1nWfPAbuUweBFGbxJLKCpPBDLXQWrU29Z/view), [BE agent](https://drive.google.com/file/d/1j6tc4cANCU9gTnbZgj8lqtJBsn0nWTPJ/view), [source register](https://drive.google.com/file/d/1JchRHs9Z3UJttaj3hOaTbEvLmaxe1xlB/view), [S01 guard](https://docs.google.com/document/d/19pJ1Oc_eRIzHUVvz6bSCIfyblnwK9EWILEP-rH-05ck/edit), Doc38–41, Doc19/20. Observed S16 deck title and slide 3 explicitly FKTP not FKRTL; EA v1.1 requires conditional dual tracks. Roadmap row 16 generic; source register Doc41 unread statement outdated. This overlay is proposed scope reconciliation, not a claim that original PPTX or raw Markdown have already been replaced. 20 sprint sequence indicative, capacity/end date reestimate, no change to S01 12 FE/8 BE PD or scope.
## 2. Sprint dependency overlay (not new committed backlog)
| Sprint | Outcome | FE handoff | BE handoff | Gate/fixture |
|---|---|---|---|---|
| 01 | Foundation | S01 guard only; synthetic dual org, no payer UI | Keep 16 proposed prerelease ops, CC-01/02/05; no new mandatory scope | DG-01–07; no remote call |
| 02 | Master/MPI | W01–05/19/20 verified master, masked identity, capability view candidate | A01–08/B01–04, CC03/04 CL04; stable scope/mapping | D4A, D1 identity; no provider code guess |
| 03 | Registration/queue | W06/W23 local booking, coverage, eligibility status separately | B05/06/08/09/12 atomic local commands; BX02/03 candidate; actual events | D1; no remote mutation in local pilot |
| 04 | Screening/rights/consent | W06/07/09/10 purpose-scoped information and refusal | B07/10/11, C13/14; authority, exact revision | D4A/D2; urgent care independent |
| 05 | Assessment/TTV/allergy | W07/W21 truthful missing/unknown | C01–05/07; actual observation/version | D2; no fabricated findings |
| 06 | SOAP/diagnosis/sign | W08/W11 sign exact revision | C06/08/09/23; signed immutable, coder separate | D2; stale sign rejected |
| 07 | Procedures/resume/addendum | W09–11/W22 actual vs planned, consent | C10–14/16/17/20–26; charge only actual | D2; no remote ACK as signature |
| 08 | Billing/cashier | W15/16 local holds, charge/invoice/payment; W23 funding design only | E01–11; CL16/17; BX04–08 candidates, no capitation per visit AR | D3A; no auto self-pay |
| 09 | Drug/warehouse master | W12 approved SKU/KFA/payer mapping | D01–04/20; local stock and mapping version | D2; no namespace equality |
| 10 | Rx/CDS/review | W08/13 clinical alerts and authorization | D08–13; hard stop, actual compound, role | D2; payer cannot override safety |
| 11 | Dispense/stock | W14 actual dispense, partial, counseling/correction | D12–16; stock/charge exact-once, correction != physical return | D2; no duplicate charge |
| 12 | Movement/opname | W12/17 transfer/count/quarantine/emergency kit | D03–07/19/20; immutable ledger | D2; no external claim from stock movement |
| 13 | Referral/external results | W10/W22 actual referral/receipt/review | C15/18/19/22/25, A08/F16; no internal lab/rad | D2/D3B; ACK not acceptance |
| 14 | Patient360/ETL | W18/W20 definition, scope, as-of reports | Doc39 JKN01–10 staging candidates and BIL/REF/QLT; completeness | D3A/B; zero N/A, incomplete UNKNOWN |
| 15 | Shared delivery/FHIR | W18 redacted status/reconcile | CE239/247–253, exact expected obligation/ACK, verified FHIR profile | C5-C1/D, D3B; no duplicate publisher |
| 16 | Dual BPJS conditional | W23 subtracks A/B/C/D below | Reuse S15 engine, signed contract and sandbox per provider; BX01–08 | Doc19 + Wave D; blocked without evidence |
| 17 | Quality/incident/risk | W17 evidence, restricted incident, survey | F01–08/16; CL18–20; one CAPA | D3B; anonymous and actual events |
| 18 | Accreditation/SOP/CAPA | W04/17/18 EP evidence, audit samples | A09/10 F09–12; official EP release and applicability | D3B; internal evidence not accreditation |
| 19 | Security/audit/DR | W18/W24 downtime and restricted operator | Pause/fence/reconcile, restore evidence; no blind rollback | C5-D, D3B; G6 |
| 20 | UAT/training/pilot | W24 synthetic and authorized sandbox walkthrough | Doc19 UAT, exact revision/role/environment; approval per capability | All applicable P0 pass; no fake PASS |

## 3. S16 recommended subtracks
| Track | Scope | Prerequisites and gate |
|---|---|---|
| S16-A common | Contract/connection capability by facility/service/date, verified mapping, identity, eligibility status, integration and operator controls | S02/03, S14/15; per-target verified contract, auth/allowlist/security; no implicit clinic type |
| S16-B FKTP | PCare registration/visit/referral, applicable Antrean and capitated period/noncapitation entitlement and reconciliation | S03/08/13/15 + approved capability, actual events and funding contract; no default SEP |
| S16-C FKRTL | Eligibility, referral/control/SEP where applicable, Antrean FKRTL, E-Klaim and verified scheme/version, adjudication/remittance | S03/06/07/08/13/15 + approved contract, exact signed manifest and installed grouper; no duplicate Claim publisher |
| S16-D conditional | i-Care, PRB/Apotek Online, WS RME/SmartClaim only approved licensed use/purpose; Aplicares beds future/N/A for no-bed scope | Independent official contract and evidence, no blanket enablement; no internal lab or full hospital |
Parallel preparation only; common foundation first, then B/C per available provider approvals; D optional per EA/PRD. Reestimate capacity and split delivery increment if required; do not promise all tracks fit existing March 14–20 sprint. Preserve local non-JKN and urgent care with external unavailable/unknown/blocked states. S16 no mandatory production launch.
## 4. Candidate packages and disposition
| Candidate | Proposed placement | Disposition / approval needed | Authority candidate |
|---|---|---|---|
| X-FIN-A | S02/03 design → S16 | REUSE capability/coverage, missing contract UI/DTO approval | BX01/CE166; JKN01/02 |
| X-FIN-B | S08 design → S16 | Conditional funding gap; period revision/roster/approved rate, no per-visit AR | BX08/JKN08 |
| X-FIN-C | S08/13 design → S16 | Conditional actual entitlement and case worklist; exclusivity approval | BX04/05/JKN06 |
| X-FIN-D | S16 | Conditional FKRTL coding/grouper; installed scheme/version approval, no national grouper implementation | BX02/04/05/JKN05/06 |
| X-FIN-E | S15 → S16 | Reuse shared sender, claim freeze/submit/reconcile; final DTO gap | BX05/CE247–250/JKN06/10 |
| X-FIN-F | S16 | Conditional verified adjudication timeline, decision evidence/transition approval | BX06/CE253/JKN07 |
| X-FIN-G | S08 design → S16 | Conditional remittance allocation/suspense and receipt identity approval | BX07/JKN09 |
| X-FIN-H | S14 → S16 | Reuse report read model; EX26 candidate, known/unknown and currency | JKN07–09 |
| X-FIN-I | S08/16 | Reuse journal; approved compensation/recognition policy | CE192/193/BX07 |
| X-FIN-J | S15/16 | Reuse delivery monitor; never mark ACK as cash | CE247/JKN10 |
| X-ENT-A | S14/17 | Reuse versioned metric and report run; definitions approved | F01/F13/F16 |
| X-ENT-B | S17/18 | Reuse evidence/control/CAPA; official EP mapping gap | F02–06/F09–11 |
| X-ENT-C | S17 | Reuse restricted incident/survey; CL18–20 unresolved | F02/F05/F07/F08 |
| X-ENT-D | S18; optional S16 | Reuse disclosure owner; i-Care/WS RME contract-specific, no unrestricted history | F12 |
| X-ENT-E | S02/15/16 | Reuse scoped namespace, approved mapping release | F14/CE241–246/BX01 |
| X-ENT-F | S15/16 | Reuse expected/actual monitor | F15/CE247–250/JKN10 |
| X-ENT-G | S15/16 | Reuse reconcile queue, verified receipt and allowed action | CE251–253 |
| X-ENT-H | S19 | Reuse downtime/DR recovery, target pause/fence | CE247/250 G6/G7 |
| X-ENT-I | S14/18 | Reuse report/export, role, suppression and cutoff | F01/F13/F16 |
| X-ENT-J | S13/17 | Reuse actual referral evaluation and evidence | F16/REF |
All 20 proposed; no new FR/form/operation ID. Scope overlay uses PRD amendment FR027/040/041/062/064/025/065, FR032/042/067–071/074/079/080/082–084, FR001–006/014/035 as group-level candidates; exact per-field FR/EP/FHIR unresolved.

## 5. Agent entrypoint — read before coding
- Both agents pin active sprint, approved scope, repo/branch, reviewed OpenAPI SHA and exact source field IDs; this repo is contract repo not backend implementation. Read EA/PRD amendment, Doc37–41 and applicable six wave matrices; report conflicting sources as BLOCKED_DESIGN; no invented endpoint, route ID, wire enum, field, provider success or secret. Candidate matrix not a wire contract. Work only approved vertical slice; no new feature in S01. Use synthetic data only until authorized sandbox.
- FE: inspect existing framework and shared form/document engine; no rewrite, typed API client, server context, cache scoped by tenant, clear upon switch; readonly derived values, actual vs plan, provider states independent from clinical/finance, masked identifiers, no PHI localStorage or analytics, no provider browser calls. Show unavailable/unknown/enabled reason, pending/unknown/rejected/ambiguous/stale/blocked and due separately. Stable intent idempotency and version per approved contract. No fake clinical/payer success; simulation label, keyboard/accessibility, screenshots for each state. Cookie+CSRF prerelease recommendation pending owner approval; do not silently convert published contracts or use browser Bearer fallback.
- BE: Node.js modular monolith/PostgreSQL, existing owner, tenant composite FK and session authority, approved privilege/purpose/effective rules, exact revision and canonical hash, atomic domain/audit/outbox/idempotency, external worker separate transaction. CE247 sole delivery authority, CE248 DAG, CE249 immutable payload, CE250 fenced attempt, CE253 inbound dedupe; exact semantic ACK. Ambiguous mutation reconcile before retry. Stable entitlement reservation, signed manifest, independent claim/adjudication/verified receipt/journal and stock ledger. No signed overwrite, no auto self-pay. No new schema/route until approved version and migration plan, test real isolated DB for concurrency/rollback/replay and tenant leakage. 
- Data/QA: Doc39 JKN01–10 candidate stage, 89 baseline family/72 gaps unchanged; effective and ingestion cutoff, watermark, grain, duplicate quarantine; missing expected delivery independently visible. Report PASS only executed with actual evidence. 175 Wave D entries unique by ID, not independent-test total. Keep official UAT Doc19 U001–042 separate, map semantic duplicates and applicability. No production data in public PR.
- Deliver per slice: approved requirement + scope, field IDs, owner/operationId + exact schema SHA, role/capability, FE screenshot states, DB migration/rollback proof, fixture IDs with actual result, security and audit evidence, FHIR/EP/provider reference or explicit BLOCKED/N/A rationale, review and signoff. No deployment or main merge from this overlay.

## 6. Consolidated gap register
| Gap | Priority | Finding | Owner candidate | Closure evidence |
|---|---|---|---|---|
| DGAP-01 | P0 design | S16 PPTX explicitly FKTP-only vs EA/PRD dual profile; roadmap vague | SA/PO + FE/BE | Replace/overlay S16 deck, reestimate by subtrack, confirm capacity |
| DGAP-02 | P0 design | Agent source register stale (Doc41 previously unread); raw markdown FE/BE/roadmap need synchronized overlay | SA/FE/BE | Update source register and links, preserve actual branch and contract authority |
| DGAP-03 | P0 contract | CC01–05 / CL01–20 / IMP dispositions open; closed draft schemas differ | SA/BE/FE | Approve exact diff/version, operation owner, errors/auth/ETag/idempotency, compatibility tests |
| DGAP-04 | P0 data | CC06 physical BX01–08/EX25/26 candidate; existing DD and ETL gaps | BE/Data | Approve dictionary/constraints, migration/backfill/shadow/recovery |
| DGAP-05 | P0-C provider | Official contract, allowed operation/version, auth/DTO/error/rate limit/sandbox missing | Integration | Provider authorized evidence by service/facility/environment; no fake endpoint or credentials |
| DGAP-06 | P0-C finance | X-FIN-A–J additional field/form candidates not approved | Finance/SA | Exact fields, source IDs/owner, entitlement, grouper, receipt identity, recognition policy |
| DGAP-07 | P0 safety/privacy | CL18–20, disclosure and anonymous/identified boundary, exact owner needed | Quality/Security/Clinical | Approval purpose, evidence, restricted access and safety |
| DGAP-08 | P0-C FHIR/EP | Exact active profile/publisher, official accreditation EP/version/applicability not verified | Integration/Quality | Field-level trace and signed mapping; no duplicate Claim publisher |
| DGAP-09 | P0 QA | 175 Wave D scenario IDs unique NOT_RUN; Doc19 42 and C5/ETL fixtures separately inventoried | QA | Canonical test registry, map overlaps, execute authorized tests; no inflated count of independent test cases |
| DGAP-10 | P0 release | No technical freeze, no production approval; no validated migration/DR | PO/Release | G1–G7 C5-D + Doc19 gates crosswalk; exact scope and approval per capability |
| DGAP-11 | P0-C UI | Actual image mockups/sequence diagrams not audited in this increment | SA/UI/UX | Check W01–24 and diagram variants against actual artifacts; no new page/form ID without approval |
Gap labels are handoff tracking aliases, not replacements for existing CC/IMP/CL/DD/ETL IDs. All OPEN. Doc38/39/40 C5-D tails verified; not approved physical or wire. Doc19 gate labels G0–G7 differ in meaning from C5-D G1–G7; qualify by document, do not conflate. Gate evidence must cover both. No technical freeze until exact scope, owner approval, official contract, schema/version, migration/rollback, tests and release decision. Next: update actual S16 PPTX + raw agent files, audit mockup/diagram and exact trace, review additional fields, validate provider evidence. No changes to original baseline 1,041/95, 277 CE/26 EX, 89 ETL families or S01 scope.
