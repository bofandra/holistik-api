# D5-D3 — FKTP outpatient process and sequence overlay
29 November 2026 | DESIGN OVERLAY v0.1 | NOT APPROVED / NOT_RUN
PDF 38A–F: https://drive.google.com/file/d/17CCBO9ygQJoEcuupujYeSVFyMDzUvzDF/view . Existing diagram folder and baseline preserved. Two process flows and four sequence diagrams. Conceptual Mermaid counterparts below are editable, not the PDF render source, and not compiled. Sources: D5-D1 DA01/05/06/07, D5-D2, BPJS Docs04/05/09 (text reviewed), Doc13/16 candidate references; Doc16 text not retrieved in this pass. No approved provider wire.
## 38A — FKTP outpatient journey
```mermaid
flowchart TD
 A["Scoped MPI and effective contract"] --> B["Shared booking and local registration"]
 A -->|Non-JKN or unverified| X["No remote dispatch; local care per SOP"]
 B --> C["Applicable eligibility query"]
 C -->|Unknown| U["Review; no auto self-pay"]
 C --> D["Shared clinical core"]
 U --> D
 X --> D
 D --> E["Signed revision and actual events"]
 E --> F["Conditional PCare registration/visit/child delivery"]
 E --> G["Funding and entitlement evaluation"]
 E --> H["Independent SATUSEHAT applicability"]
 F --> I["Exact ACK or reconcile"]
 H --> I
 G --> J["Period funding or applicable noncapitation case"]
```
Arrows conceptual, not required order of external calls. Booking, local registration, remote registration and Encounter distinct. Care and clinical safety independent of eligibility, settlement and ACK.
## 38B — Eligibility and PCare registration
```mermaid
sequenceDiagram
 participant U as Staff
 participant V as Visit and Payer
 participant D as DB and outbox
 participant A as Adapter
 participant P as PCare
 U->>V: Scoped eligibility check
 V->>D: Persist pending
 V-->>U: 202 pending
 D-->>A: Approved query
 A->>P: PC-02 candidate read
 P-->>A: Evidence or timeout
 A->>D: Scoped snapshot or UNKNOWN
 U->>V: Local registration
 V->>D: TX registration audit outbox
 D-->>A: CE-247 approved intent
 A->>P: PC-04 candidate mutation
 P-->>A: Semantic proof or ambiguous
 A->>D: Exact ref or reconcile
```
No default values or fabricated vitals. noUrut illustrative external registration ref, not local MRN or booking. Query timeout UNKNOWN, mutation uncertain AMBIGUOUS. No blind retry.
## 38C — Bidirectional queue
```mermaid
sequenceDiagram
 participant M as Mobile JKN or BPJS
 participant G as Gateway
 participant Q as Shared Queue owner
 participant D as PostgreSQL
 participant A as Adapter
 M->>G: Applicable inbound operation
 G->>Q: Auth scope key and hash
 Q->>D: TX receipt lock quota booking audit outbox
 D-->>Q: Commit replay or conflict
 Q-->>G: Contract response
 G-->>M: Receipt
 Note over Q,D: Walk-in uses same queue owner
 D-->>A: Committed actual event
 opt Contract requires outbound update
  A->>M: Approved event update
  M-->>A: Proof or uncertainty
  A->>D: Exact result or reconcile
 end
```
AF-I/O candidate IDs from Doc05; no inferred provider endpoint/status or FKRTL taskid. Replay same key/hash prior receipt, conflicting hash review; cancel only legal transition; no echo loop.
## 38D — Visit and actual children
```mermaid
sequenceDiagram
 participant C as Clinical owner
 participant D as DB and outbox
 participant W as Delivery worker
 participant P as PCare
 C->>D: TX signed clinical revision and actual events
 D-->>W: Plan approved item and dependencies
 W->>P: PC-05 visit if ready
 P-->>W: Semantic proof or uncertainty
 W->>D: Exact ACK and reference
 opt Approved child operation and dependency satisfied
  D-->>W: Actual procedure or dispense intent
  W->>P: PC-05d or PC-06 candidate
  P-->>W: Operation proof
  W->>D: Exact result or reconcile
 end
 C->>D: Addendum or actual revision; preserve history
```
Remote registration and visit dependencies are contract-specific; never fabricate evidence or send planned procedure/medication as actual. ACK old revision cannot satisfy new.
## 38E — Referral
```mermaid
sequenceDiagram
 participant C as Clinician
 participant R as Referral owner
 participant D as DB and outbox
 participant A as Adapter
 participant P as PCare
 participant S as SATUSEHAT Rujukan
 C->>R: Draft clinical indication and target
 R->>D: Scope consent exact source check
 C->>R: Issue signed referral
 R->>D: TX issue and outbox
 par PCare if applicable
  D-->>A: Approved PCare intent
  A->>P: Candidate operation
  P-->>A: Proof or ambiguity
  A->>D: Exact result or reconcile
 and SATUSEHAT Rujukan if applicable
  D-->>A: Independent target intent
  A->>S: Approved profile flow
  S-->>A: Target-specific evidence
  A->>D: Exact result or reconcile
 end
 C->>R: Actual handover or acceptance evidence
 R->>D: Owner status change
```
Provider ACK is not receiving clinician acceptance. PDF aggregates provider actors visually; Mermaid separates them. No fabricated receiving Encounter. Consent and disclosure per approved policy.
## 38F — PRB and financing
```mermaid
flowchart TD
 A["Effective program / contract / eligibility evidence"] --> B["Clinical review and actual service or dispense"]
 B --> C["Actual source revision and approved entitlement"]
 C --> D["Capitation period funding"]
 C --> E["Noncapitation case if eligible"]
 C -->|Optional approved capability| P["PRB / Apotek Online candidate operation"]
 E --> R["Reservation where required; case and adjudication"]
 P --> S["Exact ACK or reconcile"]
 D --> T["Period reconciliation"]
 R --> T
 T --> U["Verify receipt, allocation, suspense, single journal"]
```
PRB independent of funding branch, optional only. No automatic SEP/VClaim, per-visit capitation claim/AR or invoice-to-claim. Remittance advice not actual cash.
## Traceability
| Page | Baseline / forms | FR candidate | Data / ETL candidate |
|---|---|---|---|
| 38A | PF/SD 00/02/48/81 | 005/006/027/032/064/067/079 | Visit/Payer/Clinical/ENT |
| 38B | B06/B09, PF/SD 48/81 | 003/006/027/079 | CE-043/166/167/239/241/242/247; VIS-06/BIL-03 |
| 38C | B05/B06/B09/A02/A05, 02/98/99/26 | 005/006/067/079 | CE-253/239/247 |
| 38D | C01–C12/D, 14/15/17/34/81 | 032/042/064/067/079 | CE-247/248/249/250 |
| 38E | C18/F15, 22–25/81/34 supplement | 014/035/064/074/079 | referral_exchange/CE-247 |
| 38F | 34/45/48/56/81/90 | 025/027/041/064/065/067/079 | Funding/case/receipt/journal candidate |
Acceptance aliases D3-01–14 (NOT_RUN): unverified contract; non-JKN; read timeout; registration ambiguity; duplicate last slot; inbound replay; conflicting key/hash; cancellation/downstream; visit dependency missing; exact revision ACK; child planned vs actual; referral ACK vs acceptance; PRB not applicable; period funding/no visit AR and no duplicate receipt. These are local aliases, not new baseline fixture IDs.
Phase 1 = clinic pratama/utama outpatient, no internal lab/radiology; no full RS/IGD/RI or universal Puskesmas workflow. FKTP level from effective contract, not type. S01 unchanged, DGAP-11 and diagram propagation OPEN. No code, main merge or runtime; official provider contract, EP, FHIR, physical DTO, PRB detail and QA pending. Next D5-D4 FKRTL.
