# D5-D2 — Shared Outpatient Workflow
29 November 2026 | DESIGN OVERLAY v0.1 | NOT APPROVED / NOT_RUN
PDF 37A–E: https://drive.google.com/file/d/1ZHMy9HnaEYaNZ-ZrjUF2uEZvkq4yJRo0/view . Existing folder and original 36 PDFs preserved. Two process flows, three sequence diagrams; locally rendered and visually checked all five pages. Mermaid below is editable conceptual counterpart, not the PDF rendering source, and has not been compiled. Anchors D5-D1 DA01–07, EA v1.1, PRD v4.1 amendment, BPJS Docs09/10, Doc38/39, D5-C mockups. No new baseline PF/SD IDs.
## 37A — Common outpatient flow
```mermaid
flowchart TD
 A["Authenticated scope and internal MPI"] --> B["Shared booking and registration"]
 B --> C["Resolve effective service/payer capability"]
 C -->|FKTP applicable| D["PCare, Antrean, funding per contract"]
 C -->|FKRTL applicable| E["Eligibility, referral/control, conditional SEP"]
 C -->|Non-JKN| F["Local payer; no BPJS obligation"]
 C -->|Unknown or unverified| G["Block remote actions; no auto self-pay"]
 D --> H["Shared clinical core: screening, consent, Encounter, actual care, signed record"]
 E --> H
 F --> H
 G --> H
 H --> I["Actual charge and explicit responsibility; conditional funding/case"]
 H --> J["Independent expected delivery by target and exact revision"]
 I --> K["Verified receipt, allocation and reconciliation"]
 J --> L["Semantic ACK or controlled reconciliation"]
```
Clinical escalation per SOP never waits for eligibility/financial state. Clinical guards still apply. SATUSEHAT independent. Outpatient only; no internal lab/radiology.
## 37B — Configuration and activation
```mermaid
flowchart TD
 A["02B: profile and capability"] --> E["Backend applicability evaluation"]
 B["07B: payer catalogue"] --> E
 C["07F: approved effective contract"] --> E
 D["07J: financing rules"] --> E
 E --> F{"Scope, version, mapping, approval and test valid?"}
 F -->|Yes| G["Enable applicable operation; audit snapshot"]
 F -->|No| H["Disabled or blocked with reason"]
 G --> I["Re-evaluate at actual service time"]
 H --> J["Local care per SOP; review"]
```
No independent activation authority in 07J; no credential exposed; suspend new dispatch without deleting attempts. Effective snapshot immutable.
## 37C — Booking and registration
```mermaid
sequenceDiagram
 participant U as Local or Mobile JKN
 participant G as Gateway or FE
 participant V as Visit API
 participant D as PostgreSQL
 participant A as Adapter worker
 U->>G: Booking request
 G->>V: Auth scope and stable intent
 V->>D: TX lock quota, dedupe, booking, audit, outbox
 D-->>V: Commit or conflict
 V-->>G: Local result or approved inbound receipt
 G->>V: Check-in or walk-in
 V->>D: TX registration and queue
 D-->>V: Committed local references
 D-->>A: Committed event
 Note over A: Only approved routing; prevent echo
 V-->>G: Distinct booking, queue, Encounter states
```
Inbound CE-253 receipt and effect atomic with owner as applicable; same key/hash replay; conflict review. Provider booking ref not SEP or Encounter. No network inside DB transaction.
## 37D — Eligibility and clinical independence
```mermaid
sequenceDiagram
 participant U as Staff or clinician
 participant V as Visit and payer API
 participant D as PostgreSQL
 participant A as Adapter
 participant C as Clinical owner
 U->>V: Coverage verification
 V->>D: Persist scoped pending check
 V-->>U: 202 pending
 par Eligibility read
  D-->>A: Durable approved query intent
  A-->>D: Official evidence or UNKNOWN
 and Clinical work
  U->>C: Screening, consent and start per SOP
  C->>D: TX actual or signed revision
  D-->>C: Commit
 end
 U->>V: Review coverage and responsibility
 opt Verified FKRTL authorization applicable
  V->>D: Separate authorization mutation intent
  D-->>A: Approved operation
  Note over A,D: Ambiguous result requires readback
 end
```
Eligibility read timeout UNKNOWN; remote mutation ambiguous, no blind resend. Noncapitation entitlement distinct. No new provider wire or implied mandatory SEP. Clinical safety and authorization per SOP.
## 37E — Actual event, billing and delivery
```mermaid
sequenceDiagram
 participant C as Clinical owner
 participant D as DB and outbox
 participant B as Billing owner
 participant P as Delivery planner
 participant W as Worker and reconciler
 C->>D: TX actual event with revision and audit
 par Finance
  D-->>B: Committed actual line
  B->>D: Dedupe, resolve price and responsibility
  Note over B: Funding, case, invoice, receipt and journal separate
 and Integration
  D-->>P: Committed event
  P->>D: Expected manifest and unique delivery item
  D-->>W: Validated item, pinned hash, fenced lease
  W->>D: Exact ACK or blocked/ambiguous evidence
  W-->>P: Reconcile before eligible retry
 end
 Note over P,W: Independent expected vs ACK as-of
```
No capitation per-visit AR, no automatic claim from invoice, no patient-payment prerequisite for eligible claim, no double posting. No missing item hidden by job-only monitor. UNKNOWN incomplete history, N/A zero known denominator.
## Trace and acceptance
| Page | Existing anchor | FR candidates | Owner / evidence |
|---|---|---|---|
| 37A | 00/01/02/07/21/48/98–100 | 001/003/005/006/027/067/069 | MPI/Visit/Clinical; effective scope and local care |
| 37B | 01/05/07/72–74 | 002/003/027/069/074/079 | MDM/Payer/Integration; approved versions |
| 37C | 02/98/99, supplement 26 | 005/006/067/079 | Visit, CE-253 receipt, CE-239 outbox |
| 37D | 48/81, supplement 27 | 027/042/062/064/067/079 | Payer CE-166/167; Clinical owner; CE-247 |
| 37E | 49/56/75–83/103 | 025/027/041/032/067/079 | Billing; CE-239/247–252; EX-25 |
Acceptance design aliases (NOT_RUN): D2-01 tenant isolation; 02 legal type not JKN level; 03 expired/unverified capability; 04 local and inbound slot contention; 05 replay/conflict/echo; 06 non-JKN no BPJS; 07 unknown eligibility no auto self-pay; 08 urgent escalation; 09 conditional SEP mutation ambiguous; 10 signed revision immutable; 11 actual event dedupe and no capitation AR; 12 independent SATUSEHAT and exact ACK/unknown denominator. These aliases do not add source fixture IDs.
PDF simplified layout: page 37A branches are conceptual, not mandatory chronological provider calls; 37D PDF depicts interleaving, Mermaid explicitly expresses parallelism. Page 37B owner boxes are not a forced approval sequence. Technical integration routing, official EP/FHIR/provider/physical DTO bindings and exact IDs require further review; no formal freeze. S01 unchanged, DGAP-11 and diagram propagation OPEN. No code, main merge or runtime change. Next D5-D3 detailed FKTP diagrams.
