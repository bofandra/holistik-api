# Wave C5-C2 — BPJS finance physical binding (BX-04–08 / JKN-06–09)
29 November 2026 | PROPOSED / OWNER REVIEW | continuation a07a4ac. Sources: Doc38 §§8D/9A, Doc39 §149/10A, Doc40 9P–9S, Doc41 E01–E11, BPJS Docs11/13/14. No new approved CE IDs, deployed schema, provider wire, OpenAPI or DDL. S01 baseline unchanged.

## 1. Ownership and proposed columns
U=UUID, I=bigint, M=bigint minor currency units, T=controlled text, TS=timestamptz, D=date, H=SHA-256 candidate, P=private evidence reference. Every row tenant scoped (org_id U); composite tenant FKs; required unless ? conditional. Table names below are candidate aliases, not deployed entities. Money currency and rounding policy pinned; unknown never coerced to zero.
| BX | Candidate physical owner / grain | Candidate columns and safeguards |
|---|---|---|
| 04 | billing.reimbursement_case / org, facility, contract, regime, approved business key | id U, facility_ref U, contract_revision_ref U, regime_code T, case_type T, service_period_start/end D, business_key H, currency T, encounter_ref U?, coverage_ref U?, authorization_ref U?, episode_manifest_ref P?, external_reference_ref U?, created_at TS, version I. Unique scoped business key; regime immutable after submit. Episode vs multi-service manifest per verified entitlement; no case generated from invoice alone. |
| 05 | billing.reimbursement_revision / case, revision_no; child typed manifest | id U, case_ref U, revision_no I, contract_version_ref U, mapping_release_ref U, routing_rule_ref U, authorization_snapshot_ref P?, signed_summary_ref P, scheme_code T?, grouper_version T?, grouping_result_ref P?, requested_amount_minor M?, currency T, manifest_hash H, approval_ref P?, frozen_at TS?, supersedes_ref U?. Child: revision_ref U, source_kind T, source_ref U, source_revision I, role_code T, source_hash H, entitlement_basis_ref P?, code/system/release T? with coder evidence. Unique revision/source kind/ref/revision/role (approved discriminator only where needed). Frozen revisions immutable; no destructive re-submit. |
| 06 | billing.adjudication_event / connection, approved provider event key | id U, case_revision_ref U, connection_ref U, provider_event_key H, payload_hash H, status_code T, decided_amount_minor M?, currency T, decision_at TS? or decision_date D? and precision_code T, received_at TS, receipt_ref U, evidence_ref P, supersedes_ref U?, reason_code T?, reconciliation_status T. Same key/hash no new effect; conflicting hash quarantine. Current decision via approved transition and supersession, not max amount/latest arrival. |
| 07 | billing.payer_remittance + billing.payer_remittance_allocation / receipt, allocation source key | header id U, contract_revision_ref U, connection_ref U?, verified_receipt_key H, external_reference_ref U?, received_at TS, currency T, received_amount_minor M, verification_status T, evidence_ref P. Child id U, receipt_ref U, source_allocation_key H, target_kind T, case_revision_ref U?, capitation_revision_ref U?, suspense_reason T?, signed_amount_minor M, reversal_of_ref U?, approval_ref P?, journal_ref U?. Exactly one typed target or suspense, never match amount alone; unique receipt/source allocation key; verify bank/provider identity crosswalk, one real receipt. |
| 08 | billing.capitation_period + immutable revision / org, facility, contract, period, currency | period id U, facility_ref U, contract_revision_ref U, period_start/end D, currency T; revision id U, period_ref U, revision_no I, roster_count I?, roster_evidence_ref P?, roster_hash H?, cutoff_at TS, rate_version_ref U?, adjustment_rule_version_ref U?, expected_amount_minor M?, confirmed_payable_minor M?, approved_at TS?, approval_ref P?, supersedes_ref U?. Nonoverlap per contract period; expected only approved inputs, confirmed only verified statement, actual derived BX-07. No per-visit capitation AR or roster PII in broad ETL. |

## 2. Canonical bindings and transactional guards
CE-084 clinical.diagnosis_revision, CE-091 clinical.procedure_event, CE-134 pharmacy.dispense_line, CE-166 coverage, CE-170 billing.coverage_decision, CE-171 billing.charge_responsibility, CE-172 billing.charge, CE-176/177 debtor invoice/lines and CE-192 finance.journal / CE-193 finance.journal_line remain authoritative at their own grains. BX-02 authorization is independent. CE-241/242 external references and CE-253 inbound receipts retain exact evidence. CE-239 outbox and CE-247 single outbound owner; CE-248 dependency, CE-249 frozen payload, CE-250 fence, CE-251/252 reconciliation. Clinical actual, charge, authorization, case revision, adjudication, actual payer cash and journal never share a status or primary key.
- Claim eligibility uses an entitlement registry/constraint proposal: reserve stable approved reimbursable source entitlement at freeze/submit in transaction; scope org/contract/entitlement regime and approved exclusivity group; competing claims across regimes blocked unless explicit nonoverlapping entitlement with evidence. Revision replacement reconciles old external effect before release. No blanket one-encounter-one-claim. Actual service charge uses stable actual line, not lot fan-out.
- Freeze exact signed source/coding/grouper evidence, coverage/authorization and contract. Changed signed source -> new revision/reapproval; never modify frozen manifest. Separate clinical diagnosis from casemix coding. INA-CBG/iDRG only installed verified scheme/version; no assumed cutover or rate.
- Remittance header and allocation use verified actual cash and typed adjustment/reversal. Under lock, net allocated to case/period plus suspense equals verified net receipt by currency; gross/fee/withholding separately evidenced, no fabricated balancing residual. Overpayment/negative outstanding is review, not silently clamped. Reallocation paired signed entries, no new receipt. CE-192/193 one stable financial effect key with approved recognition policy; balanced per currency, no duplicate patient payment or gateway settlement. No automatic patient debt on claim rejection.
- Apply CE-253 receipt + semantic validation + domain event/audit/outbox atomically where applicable. Duplicate receipt no new effect; late contradictory evidence retained. Submit/reconcile via CE-247 exact key; ambiguous write reconcile before retry. HTTP/transport ACK not payable/cash. Older ACK cannot advance new revision.

## 3. JKN staging (Doc39 §149 aliases, no new baseline query families)
Common: org_id U, cutoff_id U, source_revision I, source_hash H, as_of_at TS, ingestion_watermark I, quality_status T, evidence_ref P?. All keys include org/cutoff. Read-only projection; unique keys before joins; as-of effective and ingestion cutoff jointly applied.
| Family | Candidate stage and unique grain | Columns / transform |
|---|---|---|
| JKN-06 | stg_jkn_claim_manifest_asof / case_key, revision, variant, target connection | BX04/05 facility, contract_revision, regime, period/episode, authorization, manifest_hash, grouper scheme/version/result, requested M?, currency, approval/applicability. Preaggregate manifest separately; independent expected operation manifest; unresolved connection separate slot (no fake key). |
| JKN-07 | stg_jkn_adjudication_asof / case_key, revision, provider scoped decision key | BX06 status, decided M?, currency, actual time/precision, received time, receipt/evidence, supersedes. Select current verified decision only under approved lifecycle; unresolved conflict -> UNKNOWN. |
| JKN-08 | stg_jkn_capitation_period_asof / facility, contract, period_start/end, currency, revision | BX08 roster count/hash, rate/adjustment versions, expected M?, confirmed M?, approved evidence; receipts derived separately JKN-09; prior revision remains historical. |
| JKN-09 | stg_jkn_remittance_allocation_asof / verified receipt key, source allocation key | BX07 receipt ref, target_kind and exact case/period revision or suspense, signed M, currency, verification/evidence, reversal and journal. Deduplicate header first, aggregate allocations by exact target and currency before joining. Unmatched receipt remains suspense. |
| JKN-10 | reuse staging.expected_delivery_state_asof from C5-C1 | Independent expected obligation, exact semantic ACK proof, late/ambiguous/missing/rejected/stale; reverse anti-join unexpected actual. Not claim approval or payment metric. |
Finance projections: requested, verified adjudicated, confirmed payable and actual allocated are separate measures. Outstanding = verified confirmed payable minus net verified allocations only when both known and same exact target revision/currency; zero receipts only when cohort completeness verified. Capitation variance = expected minus confirmed only if both known. Aggregate by currency; never SUM across currency or mix period with episode. Claims may be partially approved; disputed values and unallocated suspense shown separately. No join raw receipt lines to raw clinical manifest. Reconcile cash receipts independently with allocation and journal, including reversal. EX-26 receivable derived, not mutable balance. Historical result pinned to approved cutoff + watermark; late corrections produce new cutoff, not rewrite. Missing state history remains UNKNOWN (EX-25 candidate).

## 4. API/event binding and traceability
Doc40 9P–9S and Doc30 billing contracts remain source; candidate commands under finance/integration owners for case freeze, submit/reconcile/correct, adjudication ingestion, receipt verification/allocation/reversal and capitation revision approval. No new operationId or path. Candidate events ReimbursementRevisionFrozen, AdjudicationEvidenceVerified, PayerReceiptVerified, RemittanceAllocationPosted, CapitationRevisionApproved; exact aggregate revision, source hash, effective/recorded timestamps, correlation/causation, private ref. Atomic domain/audit/outbox, idempotency CE-255, exact approval expectedVersion; distinct request and external business key. Least privilege, masked member/claim identifier, restricted evidence, finance maker-checker, no credentials/raw clinical content in logs.
PRD candidate FR-025/026/027/041/062/064/065/067/079/082; Doc41 E01–E11, Doc38 DD-75–87, Doc39 G48/BIL-10; S14 ETL, S15 integration/FHIR, S16 BPJS, S19 recovery, S20 UAT. FHIR Coverage/Account/ChargeItem/Invoice only applicable approved profiles; E-Klaim authorized Claim/RME publisher, no duplicate facility Claim; ClaimResponse not receipt. Exact EP/profile/official field mapping pending. No internal lab.

## 5. Synthetic acceptance (NOT RUN)
| ID | Case | Expected |
|---|---|---|
| C2-01 | FKTP capitation visit | No per-visit AR |
| C2-02 | Noncapitation valid actual service | Eligible candidate only approved capability |
| C2-03 | Same source submitted under exclusive schemes | Block competing entitlement |
| C2-04 | Explicit distinct entitlements | Allow only evidenced nonoverlap |
| C2-05 | Invoice without clinical actual | No automatic case |
| C2-06 | Two lot allocations one dispense | One actual charge |
| C2-07 | Changed signed diagnosis after freeze | New revision/reapproval |
| C2-08 | Unknown grouper version | Hold applicable submit |
| C2-09 | SEP wrong coverage | Hold dependent submission |
| C2-10 | 202 transport ACK | Not adjudicated |
| C2-11 | Approval v1 after v2 freeze | Not approval v2 |
| C2-12 | Same inbound event/hash twice | One effect |
| C2-13 | Same event different hash | Quarantine |
| C2-14 | Contradictory out-of-order decision | Review, no guessed payable |
| C2-15 | Rejected claim | No automatic self-pay |
| C2-16 | Submit timeout | Reconcile before resend |
| C2-17 | Approved 100, received 70 | Outstanding 30 if complete |
| C2-18 | Unknown approved amount | Outstanding UNKNOWN |
| C2-19 | Receipt 100, allocation 70, suspense 30 | Reconcile header, suspense visible |
| C2-20 | Same bank receipt and provider file | One verified cash receipt |
| C2-21 | Wrong currency allocation | Block |
| C2-22 | Allocation reversal and reallocation | Net preserved, no new receipt |
| C2-23 | Journal replay | One balanced effect |
| C2-24 | Fee without evidence | Review, no fabricated amount |
| C2-25 | Capitation expected 10m, confirmed 9.8m, allocated 9.5m | Variance 0.2m, outstanding 0.3m (synthetic) |
| C2-26 | Late capitation revision | Prior snapshot unchanged; review allocation |
| C2-27 | Overlapping capitation period | Conflict |
| C2-28 | Missing expected delivery item | Required obligation remains |
| C2-29 | Late receipt after watermark | New cutoff only |
| C2-30 | Cross-tenant claim lookup | Deny |
| C2-31 | Unknown receipt cohort completeness | UNKNOWN not zero |
| C2-32 | Overpayment verified | Negative outstanding flagged, not clamped |

32 fixtures NOT RUN. CC-06 OPEN: physical aliases/types/constraints, entitlement exclusivity, receipt identity, finance recognition, migration/rollback, official BPJS/E-Klaim installed contracts, sandbox, FHIR/EP mapping, owner approval. Preserve 277 CE/26 EX candidates, 89 baseline ETL families/72 gaps/202 baseline fixtures; BX/JKN and C2 fixtures separate. Next C5-D cross-artifact physical consistency, migration/rollback and freeze gate. No main merge.
