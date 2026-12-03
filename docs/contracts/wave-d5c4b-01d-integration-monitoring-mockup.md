# Wave D5-C4B — 01D v1.1 Enterprise Integration Monitoring
29 November 2026 | FULL-PAGE VISUAL DRAFT / OWNER REVIEW / NOT APPROVED
Predecessors: D5-C1 MC06; D5-C4A 07J (40347fb118d74abecb438e793ff52bdbca153578); Doc39 canonical delivery/reconciliation design and Doc20 consolidation.
## Artifact
New full-page synthetic PNG verified in existing dashboard master folder: https://drive.google.com/file/d/1Q8j-xkpygw49EzIUMSLxBGXC5BMuX6_D/view . Original 01D v1.0 https://drive.google.com/file/d/1jsXOp3rpDvGaQHyrF2lYXtyFZBCbBVUx/view retained. Same dashboard and W18 reconciliation owner, no new route or form ID.
## Monitoring semantics
Derive expected obligations independently from actual clinical/business events, approved effective capability, policy, target, revision and due time, as-of scoped organization/facility/service/environment. Deduplicate at obligation identity and revision grain, not attempt/job count; delivery_item is sole dispatch authority, outbox is transactional intent and not a second sender. Keep historical obligations and revisions distinguishable. Pending not-yet-due separately; excluded/not applicable never counted as overdue. If incomplete history, watermark or applicability is unknown, display UNKNOWN and suppress completeness percentage; zero known denominator is N/A, never 100%.
Classify each due obligation once with explicit mutually exclusive as-of rules: exact revision semantic ACK (70), no delivery_item (10), known failed delivery (8), blocked validation/dependency/policy (7), ambiguous remote mutation (5). These labels are illustrative UI groups, not wire enums or exhaustive state machine. Production must also accommodate in-flight, retry waiting, overdue/stale/superseded and other existing state groups without dropping obligations or double count. ACK needs provider-supported semantic evidence matched to target, operation, exact revision and identity; HTTP 200, job completion, older ACK or operator statement cannot count. Ambiguous mutation requires authorized readback/reconciliation before any eligible retry; stable intent, fenced lease, idempotency and dependency DAG respected. No manual ACK or direct duplicate dispatch.
## Synthetic cross-check
| Target | Due | Valid ACK | Missing | Failed | Blocked | Ambiguous |
|---|---:|---:|---:|---:|---:|---:|
| BPJS FKTP | 40 | 28 | 4 | 3 | 3 | 2 |
| BPJS FKRTL | 30 | 21 | 3 | 3 | 2 | 1 |
| SATUSEHAT | 30 | 21 | 3 | 2 | 2 | 2 |
| Total | 100 | 70 | 10 | 8 | 7 | 5 |
70% = 70 / 100 for this synthetic complete known snapshot, not production KPI or target SLA.
## Visual review and required corrections
Persistent simulation/offline, as-of, filter dimensions, coherent counts, masked sample IDs, W18 link and independent applicability, zero denominator/unknown footnote present. Missing row incorrectly displays DLV reference despite absent delivery_item: display obligation reference and no delivery ID; replace 'Buat Delivery' with authorized repair/reconcile intent that enforces existing outbox/delivery_item uniqueness, never a manual sender. 'Perbaiki & Kirim Ulang' must open safe action review, not bypass known failure classification, lease, current revision, dedup or authorization. Add due date, expected source revision, semantic evidence timestamp/reference, last watermark, freshness, incomplete source and explicit not-yet-due/in-flight groups in detailed view. No inference that a capitation visit creates a per-visit claim: classify PCare visit reporting separately from period funding/claim. Use only applicable approved FKRTL authorization operation, not assume actual SEP endpoint. Export scoped, redacted, auditable and as-of pinned; no real PHI/secrets in logs. Backup/restore links permission-gated, measured restore evidence distinct from candidate RPO/RTO; no unsupported actual measurements. Production (simulation) is synthetic target context, not credential or readiness proof.
## Acceptance design (local aliases NOT_RUN)
| ID | Scenario | Expected |
|---|---|---|
| MC06-01 | Obligation due, no delivery item | Visible missing using obligation identity |
| MC06-02 | Multiple attempts for same revision | Count once |
| MC06-03 | HTTP success without semantic ACK | Not valid ACK |
| MC06-04 | ACK for older revision | Historical only, not current completion |
| MC06-05 | Timeout after mutation | Ambiguous, reconcile first |
| MC06-06 | Blocked dependency or mapping | Reason visible, no unsafe dispatch |
| MC06-07 | Known failure repaired | Authorized current intent, fenced/idempotent retry |
| MC06-08 | No applicable due obligation | N/A denominator |
| MC06-09 | Incomplete watermark or applicability | UNKNOWN, no misleading percentage |
| MC06-10 | One target disabled, other applicable | Independent expectation and delivery |
| MC06-11 | Tenant/context switch or export | Authorized scoped redacted snapshot |
| MC06-12 | Backfill, late ACK, supersession | Historical as-of reproducible; no double count |
| MC06-13 | Not due/in-flight/retry waiting | Visible distinct categories; no omitted due obligation |
| MC06-14 | Backup/restore | Approved target and measured evidence separate |
D5-C1 six priority mockup groups now have visual drafts (W23 four states plus 02B, 07B, 07F, 07J, 01D = 9 PNG drafts). This is draft availability only; 110 other PNGs inventoried, not visually audited, prior defects remain, DGAP-11 OPEN. 14 aliases not new source fixture IDs. S14/S15/S16/S19 design only; S01 unchanged. No approved provider wire, coding, DDL, deployment or main merge. Next D5-D process flow/sequence inventory and cross-artifact alignment; exact PRD/EP/FHIR/provider/physical DTO binding and technical freeze remain open.
