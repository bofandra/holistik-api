# BPJS integration: FKTP and FKRTL — design delta v0.1

Status: PROPOSED / not production contract. Phase 1 supports outpatient primary and specialist clinics without internal lab. Hospital and puskesmas-specific workflows are later scope. No provider endpoint, credential, patient data or mock implementation is published.

## Architectural decisions
- One modular monolith, shared patient, registration, encounter, clinical, referral, pharmacy, invoice and audit owners. Facility type is independent of JKN service level, license, payer contract and active capabilities.
- Capability defaults off; backend derives from effective license, approved payer contract, connection, environment, service mapping and UAT. FE renders capability projection and cannot override. Snapshot the effective policy per visit. Never use SEP/PCare/member number as a local PK.
- FKTP: PCare eligibility, registration, visit, referral; FKTP queue. FKRTL: VClaim eligibility/referral/SEP, FKRTL queue, E-Klaim only when applicable. Non-JKN remains available. i-Care, PRB, pharmacy and beds conditional. E-Klaim is a separate Kemenkes integration.
- Use existing coverage and eligibility commands, registration, referral and delivery monitoring; no duplicate owner or change to existing routes/operationIds. Provider operations are adapter commands, not direct FE endpoints.

## Internal contract delta (candidate fields, not frozen)
| Existing domain / operation | Proposed applicability and payload delta | Response / guard |
|---|---|---|
| Facility profile | jknServiceLevel FKTP/FKRTL/NOT_APPLICABLE/UNVERIFIED; effective contract reference; capability projection | server-owned capabilities; deny incompatible active contract |
| holistikRequestEligibility / holistikGetEligibility | registration/coverage reference; member identifier reference; provider inferred from contract | eligible/ineligible/unknown/pending/expired; exact check revision, checkedAt, validUntil; no raw provider payload |
| createRegistration | reuse existing request; conditional authorization reference, referral reference; no secret | local ID; clinical, coverage and delivery states distinct |
| Queue / booking owner | provider booking reference scoped to connection; source event/revision, scheduled time | duplicate same hash returns prior receipt; conflicting revision reconciled |
| Authorization owner (candidate) | coverage/registration/referral ref; intended service/date; only approved FKRTL contract | pending/issued/rejected/unknown/cancelled; external SEP restricted; operation/path pending canonical review |
| createReferral / holistikIssueReferral | incoming/outgoing clinical context, approved target, exact signed revision; FKTP or FKRTL mapping by contract | local referral state separate from provider ACK |
| Billing owner | regime SELF_PAY/PRIVATE/JKN_CAPITATION/JKN_NONCAPITATION/JKN_FKRTL (candidate); effective contract | invoice independent from reimbursement case; no auto self-pay on timeout |
| Reimbursement owner (candidate) | exact signed clinical/coding/financial snapshots, external authorization where applicable | draft/submitted/accepted/rejected/settled distinct; no inferred payment; exact routes pending |
| holistikListDelivery / holistikRetryDelivery | reuse delivery item; expected revision, reason, permission | explicit reconciliation for ambiguous mutation, no blind retry |

W/O/K/A rules: local reference and scope required for applicable command; provider identifiers conditional on approved contract; provider status, external identifier, timestamps and capability are server-owned. No route/path added by this document. Contract validation and existing schema compatibility required before OpenAPI change.

## Provider catalogue (candidate families)
PCare: reference data, participant lookup, registration, visit/diagnosis/procedure, medication, referral, reconciliation. FKTP queue: auth/availability/booking/cancel/status/attendance. VClaim: participant, referral, SEP create/read/update/cancel, control/PRB, references. FKRTL queue: schedule, booking, task milestones, cancel/status. E-Klaim: claim registration, clinical/coding, grouping, finalization, status/reconciliation. Exact method/path, DTO, security, status and version must be verified with provider before implementation.

## Delivery semantics
Domain write + audit + outbox atomic. One delivery item per stable org/target/source/variant/revision; immutable payload, dependency DAG, fenced lease; exact revision ACK. Timeout after mutation is ambiguous; readback or authorized reconciliation before retry. Inbound dedupe by org/connection/provider event key and payload hash. Same hash replay; different hash explicit revision or conflict. Clinical closure independent of payer status; urgent care not blocked. Secrets only server-side, TLS, redaction, rate limiting, audit, no raw clinical payload in logs.

## Acceptance
1. Same deployment, two synthetic organizations; FKTP cannot issue SEP, FKRTL cannot send PCare; disabled/non-JKN cannot call JKN adapter.
2. Eligibility timeout stays unknown; no auto self-pay; no fake SEP or encounter. Unauthorized cross-org reference denied.
3. Booking replay, conflicting payload and duplicate SEP request tested; ambiguous timeout never blindly repeats mutation.
4. ACK of prior source revision never marks new revision sent; clinical signed record unchanged.
5. Capitation does not imply receivable; local invoice not claim; payment/remittance separate.
6. Official sandbox, contract version, mapping and applicable SATUSEHAT validation required; no production-ready claim without evidence.

## Sources and verification
- Official service context: https://bpjs-kesehatan.go.id/user-manual-mobile-jkn/mobilejkn/antreanfktp.html and https://bpjs-kesehatan.go.id/user-manual-mobile-jkn/mobilejkn/antreanfkrtl.html
- Official Kemenkes playbook: https://satusehat.kemkes.go.id/platform/docs/id/interoperability/klaim-bpjs/
- TrustMark: https://dvlp.bpjs-kesehatan.go.id:8888/trust-mark/login.html (access/version pending)
- Community discovery only: https://github.com/bastomiadi/bpjs_webservice_catalog
