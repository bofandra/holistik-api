# Wave C5-C1 — BPJS physical binding: capability, eligibility, queue, PCare and authorization

29 November 2026 | PROPOSED PHYSICAL CONTRACT / OWNER REVIEW. Continuation C5-B4 ab3189914dad36c42148af6edf6292f87c324e0d. Doc38 §§8A/8D and CE registry; Doc39 §§117/131 and 9A–9G; Doc40 9P–9S; Doc41 B06/B09/F14/F15; BPJS Doc11. This increment covers BX-01–03, JKN-01–05 and shared JKN-10 delivery projection. C5-C2 covers BX-04–08/JKN-06–09 and finance reconciliation. Canonical table identifiers below are existing design names, not verified deployed schema. Candidate columns/types/constraints are explicit proposals; no DDL, SQL execution, official provider wire or CE ID promotion.

## 1. Canonical table binding (verified names in Doc38)
| CE | Existing design table | Authoritative grain |
|---|---|---|
| CE-002 | master.facility_profile | org/facility profile revision and effective interval |
| CE-043 | patient.patient_payer_identifier | patient/payer scoped restricted member reference |
| CE-047 | visit.appointment | organization/booking |
| CE-048 | visit.registration | organization/registration |
| CE-049 | visit.encounter | organization/encounter; registration relation |
| CE-053 | visit.queue_ticket | org/unit/service date/queue number |
| CE-054 | visit.queue_event | ticket/sequence |
| CE-162 | billing.payer_contract | payer/contract number/version |
| CE-166 | billing.registration_coverage | registration/effective coverage |
| CE-167 | billing.eligibility_check | coverage/request |
| CE-170 | billing.coverage_decision | coverage/source version/effective time |
| CE-239 | integration.outbox | committed aggregate revision/event type |
| CE-241 | integration.external_reference | org/target/env/entity/id/variant |
| CE-242 | integration.reference_revision | reference/revision |
| CE-243 | integration.target_connection | logical org/facility/target/env connection |
| CE-244 | integration.contract_version | target/env/approved version |
| CE-245 | integration.routing_rule | contract/event/source/operation/variant |
| CE-246 | integration.mapping_release | contract/release |
| CE-247 | integration.delivery_item | connection/operation/source kind/key/revision/variant |
| CE-248 | integration.delivery_dependency | item/prerequisite DAG |
| CE-249 | integration.payload_snapshot | item/payload revision |
| CE-250 | integration.delivery_attempt | item/attempt number, fence |
| CE-251 | integration.reconciliation_run | target/scope/cutoff/rule |
| CE-252 | integration.reconciliation_issue | run/open issue fingerprint |
| CE-253 | integration.inbound_receipt | target connection/provider event key |

## 2. Extension disposition and column dictionary
Notation U=uuid, T=text controlled code, I=bigint, TS=timestamptz, D=date, B=boolean, H=bytea SHA-256 candidate, P=private evidence reference UUID. R required for applicable record, C conditional, S server-derived. Tenant FK must include org_id even where omitted from shorthand. All times are UTC instants except service_date and effective local business date; pin approved timezone. All names below are proposed physical aliases for canonical fields, not statements of deployed columns.

| BX | Recommended disposition | Field / proposed type | Requirement and authority |
|---|---|---|---|
| BX-01 | REUSE CE-162/243–246 first; versioned capability policy extension only if grain cannot be expressed | org_id U, facility_profile_ref U, payer_contract_revision_ref U, service_ref U, capability_code T, jkn_level T | R; contract owner resolves facility/license and service independently of facility type |
| BX-01 | same | policy_revision I, effective_from TS, effective_to TS?, approval_ref P, enabled B | R except open end C; no overlapping active policy for same scoped capability; approved interval half-open |
| BX-01 | same | connection_ref U?, contract_version_ref U?, mapping_release_ref U?, reason_code T | C only if applicable verified route; unknown/disabled distinct; no fake connection |
| BX-01 | CE-166 snapshot extension | capability_policy_ref U?, policy_revision I?, evaluated_at TS, service_date D, applicability_code T | pin exact effective contract/policy in coverage; no history rewrite |
| BX-02 | PROPOSE separate authorization aggregate; candidate billing.service_authorization (not approved table) | id U, org_id U, coverage_ref U, coverage_revision I, registration_ref U, purpose_code T, intended_service_ref U, service_date D, contract_revision_ref U, business_key H | R for applicable authorization; stable scoped logical key separate from request idempotency |
| BX-02 | same | revision_no I, lifecycle_state T, version I, created_at TS, effective_at TS, supersedes_ref U?, referral_ref U?, reason_code T? | S revision/state; C explicit source or supersession; never infer referral from clinical outgoing referral |
| BX-02 | same | external_reference_ref U?, issued_at TS?, valid_until TS?, verification_evidence_ref P? | C verified evidence only; SEP remote identity via CE-241/242; no guessed validity; current state derived from approved transitions |
| BX-03 | REUSE CE-241/242; no new PCare table | local_entity_kind T, local_entity_ref U, local_source_revision I, variant_key T, connection_ref U, contract_version_ref U, reference_revision I, remote_reference_token P?, verified_at TS?, evidence_ref P? | CE-048 registration or CE-049 encounter exact revision; typed PCare registration vs visit variant; remote identifier restricted; no new visit master |

BX-02 state proposal: requested -> pending/ambiguous -> verified_issued or definitive_rejected; verified_issued -> cancel_pending -> verified_cancelled or unknown; supersession creates approved revision. Expiry derived only from actual evidence/approved policy; old authorization does not silently authorize new coverage. External technical ACK not authorization. Cancel/reconcile commands require permission, expectedVersion and exact reference. No route or operationId assigned.

## 3. JKN staging contract — logical names from Doc39, no new baseline families

Common projection columns: org_id U, cutoff_id U, source_revision I, source_hash H, as_of_at TS, ingestion_watermark I, quality_status T, evidence_ref P?; all stages unique at named key within cutoff; private evidence/identifiers never copied to broad analytics. Version and source effective time pinned, ingestion sequence monotonic per source partition. Null unknown distinct from zero/false. Stage is read-only for OLTP.

| Family | Stage / unique grain (org_id, cutoff_id implicit) | Additional proposed columns and source binding | Transform / DQ |
|---|---|---|---|
| JKN-01 | stg_jkn_capability_asof (facility_ref, contract_revision_ref, service_ref, capability_code) | facility/license CE-002/003, payer contract CE-162, BX-01 policy_revision, connection_ref CE-243?, contract_version_ref CE-244?, mapping_release_ref CE-246?, applicability T, reason T | Resolve service-date effective interval and approval; 0 matches UNKNOWN/disabled per policy; >1 conflict quarantine. Facility classification alone insufficient. |
| JKN-02 | stg_jkn_eligibility_asof (coverage_ref, coverage_revision, check_ref, check_revision) | CE-166/167, restricted CE-043 member_ref, contract_revision_ref, service_date D, checked_at TS?, valid_until TS?, verification_status T, eligibility_outcome T, verified_at TS? | Select latest valid authoritative check for same exact coverage/contract/identifier revision; ambiguous/expired UNKNOWN, not ineligible; no invented validity. |
| JKN-03 | stg_jkn_queue_event_asof (ticket_ref, event_sequence) and booking projection (appointment_ref, revision) | CE-047/053/054, provider_ref via CE-241/242, inbound_receipt_ref CE-253?, milestone_code T, actual_at TS?, received_at TS, source_event_key H | Actual event distinct from inbound arrival time; dedupe approved business key/hash; late event corrects new snapshot; no fabricated milestone or quota. |
| JKN-04 | stg_jkn_pcare_reference_asof (connection_ref, local_kind, local_ref, local_revision, variant_key) | CE-048/049, CE-241/242, reference_revision I?, verified_at TS?, delivery_item_ref CE-247?, outcome T | Separate registration and visit, exact source version and variant; remote identity collision review; reference only verified, ACK alone not clinical completion. |
| JKN-05 | stg_jkn_authorization_asof (authorization_ref, revision_no) | BX-02, CE-166, CE-241/242/247, coverage_revision I, service_date D, contract_revision_ref U, authorization_state T, verified_reference_ref U?, issued_at TS?, valid_until TS? | Only applicable authorization; FKTP no default SEP; wrong patient/service/contract or stale ref blocks dependent send, not urgent care. |
| JKN-10 | reuse staging.expected_delivery_state_asof (connection_ref, operation_key, source_kind, source_key, source_revision, variant_key) | CE-239/245/247–250/251–253; expected manifest, item state history and semantic ACK proof at cutoff | Independent expected obligation; LEFT JOIN exact item/ACK; missing, blocked, ambiguous, rejected, stale distinct; unresolved target slots kept separately; no retry fanout. |

All five JKN stage names except already documented capability stage are proposed explicit aliases, subject to Doc39 alias review. Preserve 89 baseline families and 72 gap IDs, JKN extensions separate.

## 4. Internal API and source/event binding
| JKN | Owner/API candidate or existing draft | Source event proposal (not approved event enum) | Downstream rule |
|---|---|---|---|
| 01 | CE-162 contract owner, holistikApproveContractVersion, holistikPublishMappingRelease (Doc36 text) | ContractPolicyApproved | No outbound send from policy update itself; reevaluate future applicability; old snapshots pinned |
| 02 | holistikRequestEligibility, holistikGetEligibility, holistikChangeCoverage (PR1 visit draft) | EligibilityCheckRequested / EligibilityEvidenceVerified / CoverageChanged | Request and verified result separate; exact coverage version, contract and member scope |
| 03 | createRegistration, holistikCallQueue/DelayQueue/RecallQueue/MarkQueueNoShow (draft) | BookingRecorded / QueueMilestoneRecorded | Actual milestone only; CE-253 inbound verified before apply; out-of-order policy |
| 04 | createRegistration, completeOutpatientEncounter (draft), CE-247 delivery owner | RegistrationCommitted / EncounterActualRevisionCommitted | Applicable PCare variant per contract; dependencies from approved rule, not guessed endpoints |
| 05 | BX-02 candidate authorization request/reconcile/cancel under coverage/integration owner | AuthorizationRequested / AuthorizationEvidenceVerified | Separate authorization from eligibility; no new operationId; exact proof required |
| 10 | listIntegrationJobs, retryIntegrationJob, reconcileIntegrationJob (Doc36 text) | DeliveryStateTransitionRecorded / ReconciliationIssueRecorded | CE-247 sole sender, CE-250 fence, no direct operator ACK |

Event envelope proposed: event_id U, org_id U, aggregate_kind T, aggregate_id U, aggregate_revision I, event_type T, schema_version I, effective_at TS, recorded_at TS, correlation_id U, causation_id U?, source_hash H, private_payload_ref P?. Atomic domain/audit/outbox commit. Event ID is not delivery business key. Unique logical event tuple incl type and optional approved event discriminator if multiple same-type events per revision are legitimate. No clinical raw text in event header. API version/error and permission remain CC-01–05.

## 5. Exact reconciliation and recovery contract
Expected key K = (org, connection, operation, source_kind, source_key, source_revision, variant); cutoff appended for projection only. Resolve logical connection separately from credential rotation; environment included via verified connection. Build expected rows from committed applicable source revision plus pinned approved routing rule, independently of CE-247 existence. Unresolved target retained by source/rule/variant slot, never fake connection; dedupe crosswalk when resolved. Require unique K in expected/item/ACK projections and quarantine duplicate K before join. ACK proof matches same item, source revision, contract, payload hash, semantic outcome and verified required reference; HTTP 200 is insufficient. State history EX-25 candidate if outbox/audit insufficient. Old fence or late ACK remains prior attempt/revision. Ambiguous write: reconcile authorized readback, no blind resend. Inbound key scoped connection, verified auth and payload hash; repeat same hash no effect, conflicting hash quarantine.

Pseudocode (not SQL compiled): expected LEFT JOIN item_asof USING(K, cutoff) LEFT JOIN ack_proof_asof USING(K, cutoff); require proof.item_ref=item.item_ref and proof.payload_hash=item.frozen_hash and proof.contract_version=item.contract_version. Classify applicability first (not required/unknown), then exact ACK, ambiguous/rejected/blocked, missing or queued/inflight with separate due flag. Retain stale/unexpected proof as independent issue. Reverse anti-join actual to expected with verified scope. Numerator exact semantic ACK; denominator distinct required obligations including unresolved required slots; incomplete UNKNOWN and zero N/A. Commit watermark only after accepted batch/checkpoint, overlap window + stable dedupe, late correction new cutoff/revision. Never use current state for old cutoff.

## 6. Traceability and acceptance
Doc41 A01.05, B05/B06/B08/B09, F14/F15; TR-03/04/12, FR-006/067/068/074/079 and applicable FR/EP candidates; exact field-level official mapping pending. S02/S03 local identity/visit, S14 ETL, S15 shared integration/FHIR, S16 BPJS, S19 recovery, S20 UAT. FHIR Patient/Encounter/ServiceRequest/Coverage only verified active profile and authorized publisher; no SEP=Encounter ID or BPJS member=IHS; no external payload assumed. No internal lab.

| Fixture | Synthetic case | Expected |
|---|---|---|
| C1-01 | Clinic type without verified contract | No JKN dispatch |
| C1-02 | Two active capability intervals | Conflict and review |
| C1-03 | Credential rotation | Same logical connection |
| C1-04 | Non-JKN visit | No JKN expected delivery |
| C1-05 | FKTP applicable PCare | No default SEP |
| C1-06 | FKRTL authorization required | Missing SEP holds dependent action only |
| C1-07 | Eligibility timeout | UNKNOWN, no auto self-pay |
| C1-08 | Coverage revision changes | Old check retained, not current |
| C1-09 | Expiry absent from provider | No invented date; policy recheck |
| C1-10 | Duplicate queue inbound same hash | One event/effect |
| C1-11 | Conflicting inbound hash | Quarantine |
| C1-12 | Late milestone | Actual time preserved, new snapshot |
| C1-13 | PCare two variants | Two distinct references on same local visit |
| C1-14 | Remote ID collision | Review, no merge |
| C1-15 | Authorization wrong coverage | Reject dependent binding |
| C1-16 | Ambiguous SEP creation | Reconcile before retry |
| C1-17 | Old revision ACK | Not current ACK |
| C1-18 | Stale lease fence | Reject state advance |
| C1-19 | HTTP 200 business reject | Not ACK |
| C1-20 | Missing CE-247 | Expected obligation remains visible |
| C1-21 | Unknown connection | Unresolved slot, no fake key |
| C1-22 | Duplicate ACK attempt | One numerator at most |
| C1-23 | Unexpected actual delivery | Reverse anti-join issue |
| C1-24 | Zero denominator / incomplete cohort | N/A / UNKNOWN |
| C1-25 | Late result after cutoff | Prior report unchanged |
| C1-26 | Cross-org/unauthorized member access | Denied; masked projection |
| C1-27 | Restore with uncertain external effect | Target paused until reconciled |
| C1-28 | Provider outage | Local care independent |

28 fixtures NOT RUN. CC-06 remains OPEN: exact physical column names/types, BX-01 overlap owner decision, BX-02 lifecycle and DB constraints, CE-241/242 revision binding, EX-25 event history, official provider contracts/fields/response semantics and sandbox, exact FHIR/EP, migration/rollback and owner approval. Next C5-C2 BX-04–08/JKN-06–09 finance/reconciliation, then C5-D. No OpenAPI/Postman/runtime/DDL/main edits or merge.
