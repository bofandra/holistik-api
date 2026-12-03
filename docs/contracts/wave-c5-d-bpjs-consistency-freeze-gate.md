# Wave C5-D — Cross-artifact consistency and technical freeze gate
29 November 2026 | DESIGN REVIEW / NOT FROZEN | follows C5-C1 a07a4ac and C5-C2 cb996cd. Clinic Ready non-lab, FKTP/FKRTL, S01 unchanged. This is a design consistency checkpoint, not provider validation, implementation or production approval.

## 1. Cross-artifact reconciliation
| Domain | Doc38 authority | Doc39 projection | Doc40 command / Doc41 trace | Boundary |
|---|---|---|---|---|
| Capability | BX01, CE162/243–246, CE166 | JKN01 | contract/mapping approval; A01.05/B09/E03 | facility type != JKN level; effective contract required |
| Eligibility | CE043/166/167/170 | JKN02 | request/read/change coverage; B09 | verified eligibility != authorization; expiry/unknown distinct |
| Queue | CE047/053/054/253 | JKN03 | registration and actual milestone commands; B05/B08 | actual vs arrival; no fabricated timestamps |
| PCare | BX03, CE048/049/241/242 | JKN04 | registration/encounter completion; B06 | exact registration or visit variant; no duplicate visit |
| Authorization | BX02, CE166/241/242 | JKN05 | candidate request/reconcile/cancel; B06/B09 | applicable FKRTL SEP, not default FKTP or emergency care blocker |
| Reimbursement | BX04/05, CE084/091/134/166/170–172/176–177 | JKN06 | finance case/freeze/submit; E01–E11 candidate group | exact signed manifest, entitlement, scheme/version; not invoice alone |
| Decision | BX06, CE253 | JKN07 | verified inbound decision; E01–E11 candidate group | technical ACK != adjudicated |
| Capitation | BX08 | JKN08 | period revision approval; E01–E11 candidate group | no per-visit AR |
| Remittance | BX07, CE192/193 | JKN09 | receipt verification/allocation/reversal; E01–E11 candidate group | actual cash != approved payable; suspense explicit |
| Delivery | CE239/241–253 | JKN10 | shared integration retry/reconcile; F14/F15 | CE247 only sender; exact revision and semantic proof |

Observed documentation drift: Doc38 §9B and Doc39 §10B include C2; Doc40 §9T and Doc41 §11A end at C1 in readback. Add finance C2 overlay in Doc40/41 and C5-D pointers to all four; original design IDs and classifications unchanged. E01–E11 is group-level lineage only, not proof of each field binding. C1/C2 contain 28+32 synthetic fixtures, NOT RUN.

## 2. Explicit normalization decisions (proposed, owner approval required)
| ID | Finding / ambiguity | Recommended resolution | Evidence to close |
|---|---|---|---|
| D01 | H/P shorthand differs in C1/C2 | hash candidate bytea 32 bytes with domain-separated canonical serialization + hash algorithm version; evidence UUID private reference with tenant FK, never raw payload; H for internal digests only, no unsalted member/NIK lookup hash | approved data dictionary and privacy review |
| D02 | case key and capitation interval | include org/facility/contract revision/regime and approved stable entitlement discriminator; capitation period uniqueness/nonoverlap scoped by effective contract lineage and currency; overlapping contract amendments require review, not duplicate period | finance contract examples + constraint test |
| D03 | queue and source events | separate effective instant, received/recorded instant, service local date and precision; pin facility timezone and source sequence; unknown actual time stays null | timezone/late event fixtures |
| D04 | external reference scope | verified logical connection includes org/facility/target/environment; rotation not new business identity; uniqueness includes operation/source/revision/variant for delivery, remote reference uniqueness only according to verified provider semantics | provider source/version + sandbox |
| D05 | entitlement concurrency | atomic reserve and freeze under scoped stable entitlement key; immutable revision, old external effect reconciled before release; no cross-regime duplicate; explicit approved nonoverlap | simultaneous submit and rollback test |
| D06 | currency / receipt | integer minor amount, pinned currency exponent and rounding; actual receipt header dedup via verified bank/provider crosswalk, typed signed allocation or suspense, separate gross/fee/withholding; exact journal effect | finance owner policy, balanced journal and replay |
| D07 | as-of projection | common cutoff + partition watermarks, effective AND ingestion filter, unique key before join, quarantine conflict; zero only with complete cohort, stale ACK no advance | historical replay / EX25 history evidence |
| D08 | API compatibility | preserve existing draft operationIds, auth decision, closed schemas; no path/event enum/field promotion without owner/versioned OpenAPI and Postman diff | CC01–05 closure and contract tests |
| D09 | publisher / accreditation | provider profile, E-Klaim installed version and authorized publisher verified per connection; no duplicate Claim; official EP exact version/element verified, internal evidence not compliance | mapping register approval |
| D10 | FE vs BE | capability states unavailable/unknown/enabled separated; FE hides/disables unsupported action with reason, BE enforces same policy; clinical chart retained during provider outage, authorization/claim status independent | role/capability matrix and UAT |

## 3. Migration / rollback design (no execution)
M0 baseline: inventory deployed schema if any, approved canonical/extension dispositions, existing data count and hashes; record migration ID and restore rehearsal evidence. M1 expand: add approved backward-compatible tables/nullable columns and indices, no destructive rename or hard constraint before profiling; feature flags default off by tenant and environment. M2 backfill: deterministic source revision and stable key; idempotent per partition/checkpoint, reconcile counts and collisions, quarantine unknowns rather than guess; no provider writes or journal posting. M3 validate: compare shadow projection per cutoff/currency, tenant FK and uniqueness, entitlement conflict, receipt allocations and exact ACK; test concurrent write and restore. M4 switch: approved flags per capability and facility; one writer only, read compatibility then explicit cutover; remote sends remain paused until independently authorized and reconciled. M5 contract: later separately approved migration after retention/rollback window; preserve signed records/audit and evidence. Rollback before switch disables candidate read paths; after switch stop dispatch, fence workers, reconcile possible remote effects and preserve new committed facts; revert compatible application or forward-fix schema, never restore blindly over clinical or financial effects. A DB rollback cannot undo SEP/claim/cash/provider effects. No deletes of signed data or blind external replay.

## 4. Release gates (all owner decisions pending)
| Gate | Required evidence | Proposed owner | State |
|---|---|---|---|
| G1 design baseline | CC01–05, CL/IMP disposition, versioned contract/field diff, exact traceability | SA/FE/BE | OPEN |
| G2 data contract | BX/CE/EX disposition, type/constraint approval, data profile, migration+rollback rehearsal | BE/Data | OPEN |
| G3 provider | authorized docs/sandbox per PCare/queue/VClaim/E-Klaim and enabled facility; credentials non-public | Integration | BLOCKED pending official evidence |
| G4 clinical / finance | clinical safety/downtime, coding/entitlement/capitation/remittance/recognition approval | Clinical/Finance | OPEN |
| G5 FHIR / EP | active profile/actor and exact official EP mapping, privacy/security review | Integration/Quality/Security | OPEN |
| G6 test | C1/C2 and D fixtures plus regression, OpenAPI/Postman compatibility, tenant tests, security/DR and UAT | QA/FE/BE | NOT RUN |
| G7 release | signed owner disposition, reviewed commit and Drive revision manifest, approved scope/feature flags, rollback decision and separate deployment approval | SA/Product/Release | NOT READY |

CC06 physical and external binding OPEN; CC07 release gate OPEN; no freeze unless G1–G7 satisfied for specific scope. S01 local registration/queue remains unchanged. S14 ETL, S15 integration/FHIR, S16 BPJS, S19 recovery, S20 UAT dependencies remain; no new lab scope.

## 5. Additional cross-artifact acceptance (design only)
| ID | Scenario | Expected |
|---|---|---|
| D-T01 | Non-JKN coverage | no BPJS expected/send |
| D-T02 | FKTP enabled PCare but SEP unsupported | PCare only, no SEP |
| D-T03 | FKRTL unknown eligibility, urgent encounter | preserve clinical care, pending payer verification |
| D-T04 | facility type changed but contract pinned | historical capability unchanged |
| D-T05 | same logical key, credential rotation | no second delivery |
| D-T06 | cross-tenant FK/reference | deny |
| D-T07 | source date-only evidence | preserve precision, no invented instant |
| D-T08 | concurrent exclusive entitlement | only one reservation |
| D-T09 | frozen signed summary corrected | new revision; old manifest retained |
| D-T10 | receipt and allocation currency mismatch | reject |
| D-T11 | incomplete receipt cohort | outstanding UNKNOWN |
| D-T12 | transport ACK no verified proof | not semantic ACK/payable |
| D-T13 | old fence and old revision ACK | no current advance |
| D-T14 | missing item for required source | denominator includes obligation |
| D-T15 | restore with possible remote commit | pause and reconcile before retry |
| D-T16 | backfill replay | no duplicate row, external send or journal |
| D-T17 | FE hides capability but direct API invoked | BE denies unsupported operation |
| D-T18 | unauthorized second Claim publisher | no duplicate send |
| D-T19 | contract version changes | new approved mapping, old exact history |
| D-T20 | rollback after verified remote effect | preserve fact; compensating approved workflow only |

20 D fixtures NOT RUN, separate from 60 C1/C2 and 202 baseline ETL fixtures. 277 CE/26 EX candidates, 89 query families/72 gaps, 1,041 fields/95 forms unchanged. No runtime/DDL/OpenAPI/Postman edits or main merge. Next Wave D: propagate reviewed decisions to UI/form/agent/sprint handoff with draft labels; no production activation.
