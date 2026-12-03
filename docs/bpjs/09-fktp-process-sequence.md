# FKTP process and sequence — v0.1

Draft: conceptual outpatient clinic flow, no internal lab. Provider paths and sequence conditional on approved contract. See Docs 04, 05, 03A and 08.

## Process flow

```mermaid
flowchart TD
 A[Facility profile and effective contract] --> B{JKN applicable?}
 B -- No --> L[Shared local registration and clinical service]
 B -- Yes --> C[Mobile JKN or walk-in: same queue owner]
 C --> D[PCare eligibility check]
 D --> E{Verified eligible?}
 E -- Unknown or ineligible --> X[Review per approved SOP; no auto self-pay]
 E -- Yes --> F[Local registration and coverage snapshot]
 X --> F
 F --> G[PCare registration delivery if applicable]
 G --> H[Shared clinical care and signed revision]
 L --> H
 H --> I{PCare delivery applicable?}
 I -- Yes --> J[Visit; procedure, medication, referral if required]
 I -- No --> K[Local billing and reconciliation]
 J --> K
 J -. Ambiguous mutation .-> M[Scoped readback or reconciliation; no blind retry]
 G -. Ambiguous mutation .-> M
 M --> K
```

## Sequence: inbound booking

```mermaid
sequenceDiagram
 participant B as BPJS Antrean FKTP
 participant G as Inbound gateway
 participant Q as Shared queue owner
 participant D as Transaction store
 B->>G: Authenticated booking request
 G->>D: Resolve CE-253 receipt key and hash
 alt identical replay
 D-->>G: Prior committed receipt
 G-->>B: Same receipt
 else new request
 G->>Q: Scoped booking command
 Q->>D: Atomically reserve quota, ticket, receipt, audit and outbox
 D-->>Q: Commit
 Q-->>G: Booking result
 G-->>B: Contract response
 else conflicting hash
 G-->>B: Approved conflict response; quarantine
 end
```

## Sequence: PCare outbound

```mermaid
sequenceDiagram
 participant H as HOLISTIK domain
 participant W as Integration engine
 participant P as PCare
 H->>W: Eligibility query
 W->>P: Scoped participant lookup
 P-->>W: Verified response or unknown
 W-->>H: CE-167 eligibility snapshot
 H->>W: Registration commit + outbox
 W->>P: CE-247 registration delivery
 alt verified business receipt
 P-->>W: External registration reference
 W-->>H: Exact ACK
 else possible mutation timeout
 W->>W: Mark AMBIGUOUS; reconcile
 W->>P: Authorized lookup if available
 P-->>W: Evidence or unresolved
 end
 H->>W: Signed visit revision + outbox
 Note over W: Required dependencies satisfied before send
 W->>P: Visit and applicable children
 P-->>W: Exact receipt or reconcile
 W-->>H: Delivery state independent of clinical closure
```

Trace: B05/B06/B09/C18, FR-005/006/014/027/032/064/067/069/074/079, CE-043/166/167/239–253; VIS-06/BIL-03/ENT; existing registration, eligibility, queue, referral and delivery owners. FHIR resources only per verified use case; EP candidates not official evidence. Tests: replay, quota conflict, unknown eligibility, ambiguous write, stale ACK, non-JKN, tenant isolation. Not executed.
