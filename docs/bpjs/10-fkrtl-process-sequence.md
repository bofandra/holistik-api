# FKRTL process and sequence — v0.1

Draft: conceptual outpatient specialist clinic, no internal lab. VClaim, Antrean FKRTL and E-Klaim only under approved applicable contract. E-Klaim is separate Kemenkes integration. See Docs 06, 07, 03A and 08.

## Process flow

```mermaid
flowchart TD
 A[Facility profile and effective contract] --> B{JKN applicable?}
 B -- No --> L[Shared local registration]
 B -- Yes --> C[Mobile JKN or walk-in; shared queue]
 C --> D[Verify eligibility and referral or exception]
 D --> E{Authorization applicable and verified?}
 E -- Review needed --> X[Approved manual review; no invented eligibility or referral]
 E -- Ready --> F[Registration and coverage snapshot]
 X --> F
 F --> G[Issue SEP if required]
 G --> H[Shared clinical care and actual milestones]
 L --> H
 H --> I[Signed RME, resume, billing and coding]
 I --> J{E-Klaim applicable?}
 J -- Yes --> K[Approved claim snapshot and grouping]
 J -- No --> M[Local billing]
 K --> N[Claim status and remittance reconciliation]
 G -. Ambiguous mutation .-> R[Scoped readback or reconciliation]
 K -. Ambiguous response .-> R
```

## Sequence: inbound queue and milestones

```mermaid
sequenceDiagram
 participant B as BPJS Antrean FKRTL
 participant G as Inbound gateway
 participant Q as Shared queue owner
 participant W as Integration engine
 B->>G: Authenticated booking or check-in
 G->>Q: Validate connection, CE-253 key/hash and scope
 alt identical replay
 Q-->>G: Prior receipt
 else new request
 Q->>Q: Atomic allocation or state transition + outbox
 Q-->>G: Committed receipt
 else conflicting hash
 Q-->>G: Conflict or authorized revision
 end
 G-->>B: Approved response
 Q->>W: Actual event with timestamp and revision
 W->>B: Applicable add queue or task update
 B-->>W: Verified receipt or reconcile
 Note over Q,W: No fabricated tasks; pharmacy only if applicable
```

## Sequence: authorization and claim

```mermaid
sequenceDiagram
 participant H as HOLISTIK domains
 participant W as Integration engine
 participant V as VClaim
 participant E as E-Klaim Kemenkes
 H->>W: Eligibility and referral query
 W->>V: Participant and referral lookup
 V-->>W: Verified response or unknown
 W-->>H: Coverage snapshot
 H->>W: Authorization commit + outbox if required
 W->>V: SEP insert
 alt verified receipt
 V-->>W: Exact SEP reference
 W-->>H: Authorization issued
 else ambiguous mutation
 W->>W: Reconcile; never blind retry
 W->>V: Authorized readback if supported
 V-->>W: Evidence or unresolved
 W-->>H: Unknown or reconciled status
 end
 H->>H: Clinical sign; billing independent
 opt Applicable reimbursement case
 H->>W: Approved exact clinical/coding/financial snapshot
 Note over W: Verify required Encounter ID/RME and dependencies
 W->>E: Approved claim operation
 E-->>W: Claim receipt or ambiguous response
 W-->>H: Independent reimbursement state
 end
```

Trace: B05/B06/B09/C18/E03, FR-005/006/014/027/032/064/067/069/074/079, CE-043/161/162/166/167/170/171/239–253; VIS-06/BIL-03/ENT; authorization and reimbursement candidate ownership requires review. FHIR Coverage/Encounter/Claim per verified profile. Test replay, invalid referral, ambiguous SEP, actual timestamps, no-pharmacy, claim applicability, wrong tenant. Not executed.
