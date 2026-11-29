# Wave D5-C4A — 07J v1.1 Billing, Invoice & Claim Configuration
29 November 2026 | FULL-PAGE VISUAL DRAFT / OWNER REVIEW / NOT APPROVED
Predecessors: D5-C1 MC04; D5-C3B 07B; D5-C3C 07F (8cfd361c3c975738934277f4dfee9a7eeccfa1b7).
## Artifact
New verified full-page synthetic PNG https://drive.google.com/file/d/1C8FQZFi4A9HwhuV-2i4WtNATnRV8arhZ/view in existing finance master folder. Original https://drive.google.com/file/d/1Zk6-AQl_r7CTElpv9OesqgDC7SU98Eo2/view retained. Same 07J workspace; not a new route.
## Design decisions
07B payer catalogue; 07F approved effective agreement/rule version; 02B facility capability; 07J financial configuration referencing those authorities, not granting independent provider capability. Scope by organization, facility, service, payer, scheme, agreement revision, environment, service-date validity, configuration revision. Maker/checker, mapping, evidence, role and activation guard. W15 owns charge/responsibility/invoice; W16 owns receipt/allocation/refund; W23 owns coverage and conditional authorization/case workflow; finance ledger is shared, not duplicated.
- Actual performed service or actual dispense is a charge candidate, not an automatic billable amount. Resolve applicable rule/version, payer responsibility, patient responsibility, covered and excluded components before invoice. Planned/cancelled service is not executed evidence. Corrections via versioned adjustments or reversal.
- Capitation: period funding/reconciliation, no per-visit JKN receivable or claim. Noncapitation: actual eligible service, verified entitlement and required exclusive reservation, approved candidate case, independent adjudication and verified receipt. No default SEP or automatic patient liability.
- FKRTL: authorization/SEP where applicable, separate approved scheme/grouper, exact signed source and manifest revision/hash, authorized coder, submit/ACK distinct from adjudication. Do not require patient payment to submit. Adjudication not cash; remittance evidence verified, allocated, residual/suspense resolved, journal once; prevent duplicate allocation/posting across invoice and claims paths.
- Non-JKN: explicit approved responsibility; no BPJS delivery obligation. Unknown eligibility not a self-pay conversion. SATUSEHAT independently applicable; no invented Coverage publication or suppression due to claim/payment.
## Visual review
Four coherent profile rows and selected unverified FKRTL configuration, persistent draft/offline and as-of. Parallel invoice and claim lanes correct prior sequential payment-first dependency. The draft uses a hospital example with inpatient/ED scope; restrict Phase 1 to eligible outpatient FKTP/FKRTL clinic capability, inpatient/ED future only. Do not infer level from clinic/hospital legal type. Active badges require effective approved scope evidence. Replace generic 'SEP/otorisasi bukan prasyarat pembayaran' with conditional approved policy: authorization not payment and patient payment not mandatory precondition of claim; do not bypass coverage/authorization requirements. Claim lane must show approved submission and semantic ACK before adjudication, separate remittance advice, actual verified cash receipt and allocation; not every remittance advice means cash received. A single underlying receipt/journal authority across lanes; not two postings. Show hold/rejection/partial payment/refund/reversal/suspense and exact snapshot, approval/test evidence in relevant tabs. 'Produksi (simulasi)' not real production access. No UI proof of functionality. No new wire path/enums/DTOs implied.
## Acceptance design (NOT_RUN, local aliases)
| ID | Scenario | Expected |
|---|---|---|
| MC04-01 | Unverified config or stale agreement | Activation blocked, explain missing proof |
| MC04-02 | Future inpatient/ED scope in Phase 1 | Cannot enable; outpatient capability only |
| MC04-03 | Planned/cancelled service | No charge or claim evidence from plan |
| MC04-04 | Capitation visit | No per-visit JKN AR/claim |
| MC04-05 | Noncapitation unknown entitlement/reservation | Claim blocked; no auto self-pay |
| MC04-06 | FKRTL valid SEP, scheme unverified | Authorization retained, claim blocked |
| MC04-07 | Eligible claim, no patient payment | No artificial payment-first prerequisite |
| MC04-08 | Accepted submission only | Not adjudicated or settled |
| MC04-09 | Remittance advice, no verified receipt | No cash posting; reconciliation pending |
| MC04-10 | Duplicate receipt/partial allocation | Idempotent posting and residual/suspense |
| MC04-11 | Non-JKN encounter | No BPJS obligation; independent SATUSEHAT |
| MC04-12 | Amendment after invoice/claim | Preserve source revisions, audit correction/reversal |
All aliases are design acceptance, not additional source fixture IDs. S08/S16 design only; S01 unchanged. DGAP-11 OPEN, owner review and QA pending. No coding, DDL, production calls or main merge. Next MC06 01D integration monitoring.
