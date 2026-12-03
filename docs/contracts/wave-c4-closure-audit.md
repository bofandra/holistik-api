# Wave C4 closure audit — semantic ownership and release blockers

29 November 2026 | DESIGN AUDIT ONLY | pinned PR2 ec2137b9e084846f352dcc4ecc9a3d4879a75f34; PR1 6b42c999392d7df976e622a3ae7997dfe3779c97. Independent comparison: Doc41 source unique IDs/classes (206 matching row occurrences, 25 repeated same-class references, 181 unique, no class conflict); five C3 inventories and C4 grouped/individual matrices: 181 unique each, zero missing/extra/duplicate or classification drift. 2A/2B original classes inherited via exact C3 ID join; 2C–2E carry explicit classes. Doc40 9I/9J are summary sections linking pinned complete matrices, not independent row copies; 9K–9M have 85 exact ID/class/disposition rows, independently matched. No claim of full textual equivalence or approval.

## Consolidated inventory

| Domain | G | R | DTO | REUSE | PARTIAL | MISSING | TEXT_OWNER | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mastering/registration |35|16|32|13|0|1|5|51|
| Clinical |35|10|32|2|7|4|0|45|
| Pharmacy/inventory |17|12|21|3|3|2|0|29|
| Billing/financing |9|9|15|1|2|0|0|18|
| Enterprise |27|11|24|9|4|1|0|38|
| Total |123|58|124|28|16|8|5|181|

Normalize 2A X as TEXT_OWNER (existing in Doc40 text, not PR1 catalog), 2B X as PARTIAL. B02.07/08 remain DTO in original disposition but overlay partial correction authority. 29 exception fields + 2 overlay = 31 distinct fields in 20 proposed work packages, not 31 new endpoints. 124 DTO and 28 REUSE still require compatibility and owner review. Proposed priority and role, no named PIC or signoff assigned. P0 blocks affected scope, P1 must be resolved or explicitly scoped/deferred by owner; conditional feature/provider only if applicable.

## Exception work packages (OPEN)

| ID | Field IDs | Candidate owner role | Priority | Decision / work | Exit evidence |
|---|---|---|---|---|---|
| CL-01 | A03.08 | IAM / Security | P0 | Account suspend/reactivate/deactivate transitions; revoke sessions, deny new login, preserve audit and signed records; role revoke stays separate. | Approved account state graph, permission matrix, session invalidation test. |
| CL-02 | A09.12 | Asset / Evidence | P1 | Reuse asset and private evidence owner; typed asset evidence link, revision, scanning and purpose; no new master. | Approved link DTO and cross-tenant test. |
| CL-03 | A10.03 A10.08 A10.11 A10.12 | Policy / Quality | P1 | Version label, review date, approvedAt event and predecessor; reuse text-only create/approve policy version; no cycle. | Version/approval schema and negative tests. |
| CL-04 | B02.07 B02.08 | MPI / Privacy | P0 | Address create exists, correction absent in demographics PATCH; approve exact address correction lifecycle/authority, region release and historical revisions. | Correction DTO and audit plus stale revision test. |
| CL-05 | C01.14 C15.07 C15.12 | Clinical / Nursing | P0 | One shared handover/escalation actual action and receipt contract; screening followup only for real screening. | Exact source/recipient/action time/evidence; no invented screening; receipt not ACK. |
| CL-06 | C04.13 | Clinical / Pharmacy | P0 | Medication reconciliation review separate from history/allergy; pin medications and discrepancies; unresolved state explicit. | Approved review/revision contract and discrepancy test. |
| CL-07 | C10.09 | Clinical / Care Plan | P0 | Skip/cancel reason, effectiveAt, expectedVersion; no completed/billable source for skipped activity. | State graph, no charge/FHIR performed on skip. |
| CL-08 | C14.06 C14.07 C14.08 C14.09 | Clinical / Consent / Privacy | P0 | Reuse procedure explanation only when scope matches; non-procedure refusal owner, actual explanation and recipient authority; never convert refusal to consent. | Scope/revision policy, refusal and revoked-consent tests. |
| CL-09 | C20.11 | Medical Records / Security | P1 conditional | Optional certificate verification separate from issue/revoke; if enabled use non-enumerable hashed token, expiry, minimal metadata, revoke; if disabled no public endpoint. | Approved feature applicability, privacy and token expiry/revocation tests. |
| CL-10 | C22.10 | Clinical / Follow-up | P1 | Explicit cancel reason/version; not completion or deletion. | Cancellation and stale update tests. |
| CL-11 | D01.06 | Terminology / Pharmacy | P0 | One verified mapping owner; resolve reviewTerminologyMapping alias, local SKU distinct KFA/BPJS code. | Release/namespace mapping proof and compatibility. |
| CL-12 | D12.09 | Pharmacy / QA | P0 | Actual scan evidence on independent verification; separate async lifecycle only if SOP needs it; no stock effect on scan. | Wrong lot and replay tests, approve SOP. |
| CL-13 | D16.02 | Pharmacy / Inventory / Finance | P0 | Record correction separate from physical return; compensate only proven effects, preserve original, charge/refund independent. | Exact source effect and correction approvals; no fictitious stock return. |
| CL-14 | D17.08 | Pharmacy / Safety | P1 conditional | Local ADR and review owner exists; external reporting reference only verified and applicable; provider wire excluded. | Authorized report reference evidence or documented disabled scope. |
| CL-15 | D20.08 | Inventory / Security | P0 | Reconcile controlled-access event to ledger snapshot; variance investigated; adjustment independent. | Evidence and discrepancy workflow, no direct balance rewrite. |
| CL-16 | E04.07 | Billing / Coverage | P0 | Independent pricing and responsibility holds; authorized release/reprice with exact price/coverage revision; unknown not zero/self-pay. | Hold transition, concurrency and coverage unknown tests. |
| CL-17 | E10.02 | Finance / Cashier | P0 | Void, credit and refund owners exist; explicit allocation reversal and chargeback scope; immutable compensation, funding cap. | Typed transitions, ledger balance and concurrent refund/chargeback tests. |
| CL-18 | F02.08 F02.11 | Quality / Privacy | P0 | Actual notification evidence vs escalation; restricted confidentiality and authorized reclassification; no arbitrary downgrade. | Notification failure/urgent care and reclassification audit tests. |
| CL-19 | F05.07 | Quality / PPI | P1 | Link noncompliant observation to shared finding/action evidence and checklist revision; no duplicate CAPA. | Approved conditional finding rule and missing-not-pass tests. |
| CL-20 | F08.10 F08.11 | Feedback / Privacy | P0 | Separate identified encounter linkage and lawful follow-up permission/expiry/revocation; anonymous never linkable. | Approved privacy policy, anonymous rejection and revocation tests. |

## Compatibility blockers (OPEN)

| ID | Priority | Candidate owner | Work | Exit evidence |
|---|---|---|---|---|
| CC-01 | P0 | SA / IAM / Security | Browser cookie+CSRF revised prerelease; no browser bearer fallback; session context rotation, logout, permissions. | Security model and negative tests; old/new consumers migrated. |
| CC-02 | P0 | SA / Mastering / FE / BE | Closed-schema DTO and S01 16 operations; timezone only PATCH; profile revision separate; missing login/me/logout/practitioner PATCH candidate IDs not assigned. | Exact request/response/schema diff, approved migration. |
| CC-03 | P0 | MPI / FE / BE | Choose canonical patient DTO and secure search response, birth precision/no fabricated DOB, address correction separately. | Old/new fixtures, scope and identity matching tests. |
| CC-04 | P0 | Registration / Coverage / Integration | Resolve patient/unit/service/visit/payer fields, arrival/queue/coverage, independent authorization; no default self-pay. | Atomic registration and negative eligibility fixtures. |
| CC-05 | P0 | SA / API Platform / QA | Response/error envelope, If-Match 412/428 versus 409, cursor, idempotency scope/hash/in-flight/TTL and stable business keys. | Version and replay compatibility matrix, negative tests. |
| CC-06 | P0 | Integration / Finance / Clinical / Data | BX-01–08 and JKN-01–10 exact physical/event mapping, eligibility/SEP, funding, claim revision, remittance, authenticated inbound, CE-247 sole send. | Verified authorized provider contracts/sandbox, applicable FHIR, exact lineage and reconciliation. |
| CC-07 | P0 | SA / Release / QA | Reconcile PR1 and PR2, pin owner route/id/schema/permission, approved OpenAPI/Postman/consumer migration, lint and UAT; PR2 mergeable=false unresolved. | Reviewable PR, CI lint, acceptance evidence and signoff; no merge without approval. |

## C5 readiness and Wave D sequencing

1. C5-A CC-01/02/05 + CL-01: select explicit revised S01 prerelease contract and exact schema diff, migrate draft consumers; do not mutate baseline or mint routes without reviewed decision.
2. C5-B CC-03/04 + CL-04 and clinical/pharmacy/finance dependencies: close owner decisions for actual source, consent, corrections, financial effects and shared master; verify all applicable constraints.
3. C5-C CC-06: exact BX/JKN source/target binding, separate local event vs delivery ACK vs clinical acceptance/adjudication/settlement; one CE-247 delivery authority, exact revision/fence, ambiguous reconciliation, scoped inbound dedupe; official provider evidence and applicable FHIR/EP verification. Non-JKN no JKN send, FKTP/FKRTL capability/contract gate, no internal lab.
4. C5-D CC-07 release checklist: review OpenAPI/Postman compatibility, physical schema/staging/event contract, permission and approval, sandbox/UAT, audit evidence and risk acceptance. Wave D propagates only reviewed decisions to UI/form/agent/sprint; draft propagation clearly marked. No runtime or baseline edits in audit.

Design coverage 181/181; 173 documented scenario entries across 2A–2E (18+26+41+30+58; mixed row and cross-domain, not deduplicated test cases), all NOT RUN. IMP-06/08 and CC-01–07 OPEN. IMP-02/04/05/07 and official contract/EP/technical freeze gates remain open. No changes to OpenAPI/Postman/runtime/DDL/main, no merge, no official verification.

## Normalized ID registry (all REVIEW)

| Field | Original | Disposition | Exception package |
|---|---|---|---|
| A01.02 | G | DTO | — |
| A01.05 | G | DTO | — |
| A01.15 | G | DTO | — |
| A01.03 | R | DTO | — |
| A01.07 | R | DTO | — |
| A01.08 | G | DTO | — |
| A01.09 | G | DTO | — |
| A01.10 | G | DTO | — |
| A01.11 | G | DTO | — |
| A02.10 | G | REUSE | — |
| A03.01 | G | DTO | — |
| A03.03 | G | DTO | — |
| A03.04 | G | DTO | — |
| A03.07 | G | DTO | — |
| A03.05 | G | REUSE | — |
| A03.08 | G | MISSING | CL-01 |
| A06.07 | G | DTO | — |
| A06.08 | G | DTO | — |
| A06.09 | G | DTO | — |
| A07.03 | R | REUSE | — |
| A08.03 | R | DTO | — |
| A09.12 | G | TEXT_OWNER | CL-02 |
| A10.03 | G | TEXT_OWNER | CL-03 |
| A10.08 | G | TEXT_OWNER | CL-03 |
| A10.12 | G | TEXT_OWNER | CL-03 |
| A10.11 | G | TEXT_OWNER | CL-03 |
| B01.05 | G | DTO | — |
| B01.06 | R | DTO | — |
| B01.07 | G | REUSE | — |
| B02.07 | R | DTO | CL-04 |
| B02.08 | R | DTO | CL-04 |
| B02.09 | R | REUSE | — |
| B02.11 | R | REUSE | — |
| B02.12 | R | DTO | — |
| B03.04 | G | REUSE | — |
| B03.08 | G | REUSE | — |
| B04.05 | G | DTO | — |
| B04.09 | R | REUSE | — |
| B05.05 | R | REUSE | — |
| B06.07 | G | DTO | — |
| B06.08 | R | REUSE | — |
| B07.02 | G | DTO | — |
| B07.05 | G | DTO | — |
| B07.07 | G | DTO | — |
| B07.08 | G | DTO | — |
| B08.01 | R | REUSE | — |
| B08.04 | R | REUSE | — |
| B09.02 | R | DTO | — |
| B10.01 | G | DTO | — |
| B10.08 | G | DTO | — |
| B12.03 | G | DTO | — |
| C01.05 | G | DTO | — |
| C01.06 | G | DTO | — |
| C01.07 | G | DTO | — |
| C01.08 | G | DTO | — |
| C01.09 | G | DTO | — |
| C01.13 | G | DTO | — |
| C01.14 | R | PARTIAL | CL-05 |
| C04.12 | G | DTO | — |
| C04.13 | G | MISSING | CL-06 |
| C05.09 | G | DTO | — |
| C06.05 | G | DTO | — |
| C06.06 | G | DTO | — |
| C06.07 | G | DTO | — |
| C06.10 | G | DTO | — |
| C06.11 | G | DTO | — |
| C08.07 | G | DTO | — |
| C10.08 | G | DTO | — |
| C10.09 | G | MISSING | CL-07 |
| C11.10 | R | DTO | — |
| C12.12 | R | DTO | — |
| C14.06 | G | PARTIAL | CL-08 |
| C14.07 | G | PARTIAL | CL-08 |
| C14.08 | G | PARTIAL | CL-08 |
| C14.09 | G | PARTIAL | CL-08 |
| C15.07 | G | PARTIAL | CL-05 |
| C15.12 | R | PARTIAL | CL-05 |
| C16.02 | G | DTO | — |
| C16.08 | G | DTO | — |
| C16.10 | G | DTO | — |
| C17.05 | R | REUSE | — |
| C17.06 | G | DTO | — |
| C17.08 | G | DTO | — |
| C20.02 | R | REUSE | — |
| C20.11 | G | MISSING | CL-09 |
| C21.08 | R | DTO | — |
| C22.02 | G | DTO | — |
| C22.04 | G | DTO | — |
| C22.05 | G | DTO | — |
| C22.08 | G | DTO | — |
| C22.10 | G | MISSING | CL-10 |
| C23.06 | R | DTO | — |
| C24.03 | G | DTO | — |
| C24.06 | G | DTO | — |
| C26.14 | R | DTO | — |
| C26.15 | R | DTO | — |
| D01.04 | R | DTO | — |
| D01.06 | R | PARTIAL | CL-11 |
| D01.08 | R | DTO | — |
| D01.10 | G | DTO | — |
| D02.01 | G | DTO | — |
| D02.09 | G | DTO | — |
| D04.01 | R | REUSE | — |
| D04.02 | R | DTO | — |
| D04.03 | R | DTO | — |
| D04.07 | R | DTO | — |
| D06.02 | G | DTO | — |
| D07.10 | G | DTO | — |
| D10.01 | R | DTO | — |
| D10.03 | G | DTO | — |
| D12.05 | G | DTO | — |
| D12.06 | R | DTO | — |
| D12.09 | G | PARTIAL | CL-12 |
| D13.01 | R | REUSE | — |
| D13.04 | G | DTO | — |
| D14.09 | G | DTO | — |
| D14.11 | G | DTO | — |
| D15.09 | R | REUSE | — |
| D15.10 | G | DTO | — |
| D16.02 | G | MISSING | CL-13 |
| D17.08 | G | PARTIAL | CL-14 |
| D18.02 | G | DTO | — |
| D19.01 | R | DTO | — |
| D20.02 | G | DTO | — |
| D20.08 | G | MISSING | CL-15 |
| E01.01 | G | DTO | — |
| E01.10 | R | DTO | — |
| E02.08 | R | DTO | — |
| E03.05 | G | DTO | — |
| E03.06 | G | DTO | — |
| E03.08 | R | DTO | — |
| E04.07 | G | PARTIAL | CL-16 |
| E04.08 | R | DTO | — |
| E05.03 | G | DTO | — |
| E05.04 | G | DTO | — |
| E06.10 | R | DTO | — |
| E08.06 | R | DTO | — |
| E08.09 | R | DTO | — |
| E08.10 | G | REUSE | — |
| E09.02 | R | DTO | — |
| E09.06 | G | DTO | — |
| E10.02 | G | PARTIAL | CL-17 |
| E10.10 | R | DTO | — |
| F01.01 | G | REUSE | — |
| F01.02 | G | DTO | — |
| F01.03 | G | REUSE | — |
| F01.04 | G | DTO | — |
| F01.06 | G | DTO | — |
| F01.07 | G | REUSE | — |
| F01.12 | G | REUSE | — |
| F02.08 | G | PARTIAL | CL-18 |
| F02.11 | G | PARTIAL | CL-18 |
| F03.01 | R | REUSE | — |
| F04.02 | G | DTO | — |
| F04.03 | G | DTO | — |
| F05.07 | G | PARTIAL | CL-19 |
| F06.01 | R | DTO | — |
| F06.03 | G | DTO | — |
| F06.08 | R | DTO | — |
| F07.08 | G | DTO | — |
| F07.09 | G | DTO | — |
| F07.12 | G | REUSE | — |
| F08.02 | G | DTO | — |
| F08.05 | G | DTO | — |
| F08.10 | G | PARTIAL | CL-20 |
| F08.11 | G | MISSING | CL-20 |
| F09.01 | R | REUSE | — |
| F09.09 | G | DTO | — |
| F10.04 | G | DTO | — |
| F11.02 | R | REUSE | — |
| F11.11 | G | DTO | — |
| F12.04 | G | DTO | — |
| F12.11 | G | DTO | — |
| F12.13 | G | DTO | — |
| F13.02 | G | DTO | — |
| F14.01 | R | DTO | — |
| F14.03 | R | DTO | — |
| F15.02 | R | DTO | — |
| F15.06 | R | DTO | — |
| F15.08 | R | REUSE | — |
| F15.10 | R | DTO | — |
