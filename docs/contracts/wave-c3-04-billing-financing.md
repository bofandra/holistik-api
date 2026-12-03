# Wave C3-04 — Billing and financing contract reconciliation

Design review only: 11 forms, 111 source fields, 9 G + 9 R recommendations; original classifications retained. No provider wire contracts, OpenAPI edits, code, secrets, PHI or executed tests.

## Contract invariants

One charge engine, independent actual clinical event, pricing, coverage/responsibility, invoice, reimbursement case, adjudication, remittance, payment, allocation, refund and journal. Amounts integer minor units with currency and pinned rounding rule; quantities exact decimals. Unknown is not zero or self-pay. No unauthorized patient excess charge. Effective payer contract and funding regime selected by verified facility capability, service scope and effective date, not clinic type or latest tariff. Actual service can have costing without receivable. One billable source business key per charge type; split responsibility and invoice assignments do not multiply charge. Capitation period never per-visit claim. Noncapitation and FKRTL reimbursement separate eligible case/revision with verified evidence. Approved claim does not equal actual received payment. Candidate internal DTOs only; no new provider wire path or operationId asserted; preserve 32 baseline operations/46 schemas, existing auth/response compatibility. Actor/org derived, money effects atomic with ledger/outbox; transport idempotency distinct from logical posting. CE-247 sole external delivery authority, not accounting authority.

## Field-level recommendations

### E01.01 — Kode tarif

Original G | PROPOSED / OWNER REVIEW

UI kode_tarif; string; W | DB G stable tariff code absent from billing.tariff_version; propose tariff identity scoped org/service/payer/currency/pricing unit; version ID separate; no duplicate master | API [G] holistikCreateTariff /serviceId,/payerId,/currency identifies price context; stable tariffCode and pricing unit identity missing; do not duplicate master | Guard sumber: Unik per organisasi, serviceId, payer group, versi.

DTO / ownership / validation: Candidate /tariffCode stable within org, service, payer group, currency and pricing-unit context; /tariffVersionId server-assigned; /pricingUnitId approved master. Effective interval and price version immutable once used; no duplicate service catalogue. Preserve existing create DTO until reviewed version change.

Acceptance (NOT RUN): Concurrent overlapping approved prices for identical scope rejected; historical invoice keeps exact original tariff revision.

### E01.10 — Riwayat tarif sebelumnya

Original R | PROPOSED / OWNER REVIEW

UI supersedes_tariff_id; uuid; A | DB G explicit supersedes/version family reference not yet modeled consistently; preserve immutable historical price | API [R] holistikListTariffs as-of historical versions; supersedes/version family pointer absent, no overwrite | Guard sumber: Referensi versi lama, histori invoice immutable.

DTO / ownership / validation: Read /tariffFamilyId,/tariffVersionId,/supersedesVersionId and effective interval in listTariffs as-of projection; server derives prior approved same-family revision, no arbitrary cross-family successor. Preserve old response compatibility.

Acceptance (NOT RUN): New tariff does not recalculate issued invoice; cross-family predecessor and cycle denied.

### E02.08 — Catatan perkiraan

Original R | PROPOSED / OWNER REVIEW

UI catatan_perkiraan; text; O | DB C billing.estimate_line.explanation; G header disclaimer/note if estimate-level needed; do not fabricate guarantee | API [R] server-generated disclaimer/line explanation; header note shape not explicit, no promised coverage | Guard sumber: Menjelaskan apa yang belum termasuk.

DTO / ownership / validation: Reuse line /explanation; candidate header /estimateNote optional and server-generated /disclaimerSnapshot with rule version, exclusions and validity. Distinguish estimates from authorized benefits; no guaranteed coverage wording.

Acceptance (NOT RUN): Unknown benefit remains unknown; estimate expired or changed care requires recalculation, no automatic charge.

### E03.05 — Batas manfaat

Original G | PROPOSED / OWNER REVIEW

UI batas_manfaat; money(IDR); K | DB G coverage_decision evidence/basis; explicit benefit limit amount/currency/period/remaining and plan scope if partner actually supplies it; no invented ceiling | API [G] holistikGetCoverageDecision contract model/status/evidence, no explicit verified benefit ceiling/remaining/period DTO; unknown if not supplied | Guard sumber: Jika provider menyediakan limit dan berlaku.

DTO / ownership / validation: Candidate read /benefitLimit {scopeRef,amountMinor,currency,periodStart,periodEnd,remainingMinor?,sourceEvidenceRef,verifiedAt,status}; only if provider/contract supplies authoritative data; nullable unknown vs zero, date and currency validated. Not editable local promise.

Acceptance (NOT RUN): Absent limit displayed UNKNOWN, not zero/unlimited; stale limit cannot approve unauthorized service.

### E03.06 — Porsi pembayar

Original G | PROPOSED / OWNER REVIEW

UI porsi_pembayar; decimal(0..100%); W | DB G billing.charge_responsibility.amount_minor; proposed percentage rule at coverage decision, validate sum and rounding per applicable charge, do not duplicate authoritative allocation | API [G] responsibility preview per charge; percentage rule and deterministic rounding not explicit; authoritative amount rows, not editable percent | Guard sumber: Jumlah alokasi seluruh payer <=100% (sisanya self-pay).

DTO / ownership / validation: Candidate /responsibilityRules[] {debtorRef,shareBasisPoints,ruleVersionId} for approved contractual preview; 0–10000 basis points per applicable charge, deterministic minor-unit rounding with documented residual allocation. Final charge_responsibility amounts authoritative, not percent. Residual is self-pay only with verified lawful responsibility; otherwise unassigned/hold, explicitly supersedes source guard auto residual assumption.

Acceptance (NOT RUN): Three allocations cannot exceed charge; rounding produces exact sum for fully resolved charge; unknown BPJS eligibility never creates patient debt.

### E03.08 — ID kontrak penjamin

Original R | PROPOSED / OWNER REVIEW

UI payer_contract_id; uuid; K | DB C billing.registration_coverage.payer_contract_id / coverage_decision.payer_contract_id; version and active period | API [R] holistikGetCoverageDecision contract model projection; exact payerContractId/revision pinning pointer review; server resolves effective scope | Guard sumber: Jika kontrak/paket penjamin digunakan.

DTO / ownership / validation: Read /payerContractRef {contractId,revision,effectiveFrom,effectiveTo?,fundingRegime} from verified registration coverage/decision, effective as of service under approved rules, not client override. Contract type not inferred from clinic type.

Acceptance (NOT RUN): Inactive or wrong-org contract cannot authorize service; historical decision retains pinned revision.

### E04.07 — Alasan hold

Original G | PROPOSED / OWNER REVIEW

UI alasan_hold; text; K | DB G pending_price reason code/evidence or typed hold record; distinguish pending pricing from pending responsibility | API [G] typed pricing/responsibility hold reason/evidence absent; no automatic zero price | Guard sumber: Wajib saat hold/manual exception.

DTO / ownership / validation: Candidate /holds[] {kind:PRICING|RESPONSIBILITY,reasonCode,evidenceRef?,createdAt,status} with owner-controlled release/reprice command; no generic free-form status patch. Keep actual care event independent; no fabricated zero amount.

Acceptance (NOT RUN): Unknown tariff or liability keeps applicable financial item held; service completion and valid other items unaffected.

### E04.08 — Penanggung biaya

Original R | PROPOSED / OWNER REVIEW

UI penanggung_biaya; payer_ref; W | DB C billing.charge_responsibility.debtor_kind/debtor_ref + decision_id; source W selection cannot override verified contract | API [R] holistikRecordCoverageDecision responsibility preview by charge, /debtorKind,/debtorRef in invoice preview; exact responsibility rows review | Guard sumber: Payer aktif dan coverage sesuai E03.

DTO / ownership / validation: Read authoritative /responsibilities[] {responsibilityId,debtorKind,debtorRef,amountMinor,currency,decisionRevision} tied to charge and confirmed coverage; candidate typed preview, no uncontrolled manual debtor override. Verified residual/exception policy only.

Acceptance (NOT RUN): Payer mismatch denied; mixed payer rows sum to approved responsible amount without duplicating charge.

### E05.03 — Item jasa

Original G | PROPOSED / OWNER REVIEW

UI item_jasa; service_ref; W | DB G service/drug typed reference for manual charge not explicit in adjustment; use source_evidence_ref + candidate manual item reference, server validates actual | API [G] typed service/drug reference absent for manual charge; sourceEvidenceRef alone not item identity | Guard sumber: Master tarif aktif dan alasan relevan.

DTO / ownership / validation: Candidate manual-charge request /itemRef oneOf {serviceId} or {drugProductId} and sourceEvidenceRef, tariffRevisionRef; actual billable event verified or approved exception with reason, maker-checker. Existing adjustment owner, no fabricated procedure/dispense.

Acceptance (NOT RUN): Invalid service or duplicate actual source cannot create another charge; manual approval cannot create clinical evidence.

### E05.04 — Jumlah

Original G | PROPOSED / OWNER REVIEW

UI jumlah; decimal; W | DB G requested quantity/unit vs requested_delta_minor conflict; explicit quantity basis and monetary delta, no user overwrite original price | API [G] /requestedDeltaMinor explicit but quantity/unit basis absent; validate monetary cap and actual source quantity | Guard sumber: >0 sesuai UOM, limit override.

DTO / ownership / validation: Candidate /quantity decimal >0, /unitId, /pricingBasisRef; /requestedDeltaMinor remains existing monetary adjustment input subject to cap and verified basis; do not reinterpret delta as quantity. Server recomputes and stores immutable calculation, exact conversion/rounding; sign and amount by action policy.

Acceptance (NOT RUN): Incompatible units or conflicting amount rejected; manual price correction does not overwrite original charge or stock.

### E06.10 — Alokasi penjamin

Original R | PROPOSED / OWNER REVIEW

UI payer_allocation; json; W | DB G billing.charge_responsibility + invoice debtor_kind/ref; typed allocation rows replace opaque json as source; group by debtor/currency; API compatibility doc40 | API [R] preview /debtorKind,/debtorRef and candidate responsibility IDs; typed allocation rows vs opaque baseline JSON compatibility gap | Guard sumber: Split payer dan patient responsibility; total balance konsisten.

DTO / ownership / validation: Candidate /responsibilityAllocations[] {responsibilityId,debtorKind,debtorRef,amountMinor,currency,revision}; server groups invoice by debtor/currency, unique assignment of each allocated portion under lock; legacy opaque JSON read preserved until versioned migration, not independent write authority.

Acceptance (NOT RUN): Concurrent preview/issue cannot invoice same responsibility twice; stale allocation rejected; totals reconcile exact minor units.

### E08.06 — Kasir

Original R | PROPOSED / OWNER REVIEW

UI kasir; user_ref; A | DB G billing.payment.cashier_shift_id → cashier_user_id; noncash/operator identity may need explicit actor reference from payment_event/audit | API [R] candidate /cashierShiftId; actual cash actor session, noncash operator/payment event attribution gap | Guard sumber: Session cashier; tidak bebas.

DTO / ownership / validation: Read /cashierShiftId and /receivedByActorRef from authenticated shift/payment confirmation event, distinct from noncash gateway or later receipt issuer; no client impersonation. Noncash where no human receiving actor, explicit processor type and verified evidence.

Acceptance (NOT RUN): Cash without active authorized shift denied; gateway callback cannot masquerade as cashier.

### E08.09 — Provider transaksi

Original R | PROPOSED / OWNER REVIEW

UI payment_provider_id; string; K | DB C billing.payment.provider_id + provider_transaction_id; provider environment scope, string source vs UUID mapping | API [R] holistikGetPayment provider settlement metadata; exact providerId/env mapping from configured connection, not free client string | Guard sumber: Wajib jika QRIS/EDC via gateway.

DTO / ownership / validation: Read /providerRef {connectionId,providerCode,environment,transactionRef,status} from approved configured connection and verified provider response. Scoped uniqueness across org/provider/env, safe masked display, no arbitrary external ID proof.

Acceptance (NOT RUN): Same transaction replay no extra receipt; wrong environment or unverifiable callback held.

### E08.10 — Idempotency pembayaran

Original G | PROPOSED / OWNER REVIEW

UI payment_request_id; uuid; A | DB G command idempotency key/request record shared infrastructure; payment.source_event_id not interchangeable with request ID | API [G] command request idempotency header/store and exact provider dedupe business key binding not explicit in P24 text; source_event_id distinct | Guard sumber: Mencegah double posting pada retry.

DTO / ownership / validation: Bind existing P24 payment command to Idempotency-Key and shared command record CE-255 (verify exact baseline owner); scope org/operation/key, request hash, immutable receipt, conflict on different payload. Separate verified provider transaction business key and payment source_event_id; atomic confirmation/allocation/journal intents. Ambiguous remote payment query before retry.

Acceptance (NOT RUN): Parallel same key same payload one payment; different payload conflict; different key same provider transaction one confirmation; timeout never assumed failed or paid.

### E09.02 — Invoice terkait

Original R | PROPOSED / OWNER REVIEW

UI invoice_terkait; invoice_ref; W | DB C billing.payment_receipt.allocation_snapshot → billing.payment_allocation.invoice_id; source W single invoice vs split payment, display applicable refs | API [R] holistikGetPaymentReceipt allocation snapshot and invoice refs; single baseline vs split payment response shape review | Guard sumber: Harus memiliki payment confirmed.

DTO / ownership / validation: Read /invoiceRefs[] and /allocationSnapshot[] {invoiceId,allocationId,amountMinor,currency,revision}; confirmed payment only; multi-invoice supported through approved versioned projection, preserve existing single-invoice contract where applicable. Receipt snapshot not current balance authority.

Acceptance (NOT RUN): Split payment produces one receipt snapshot with correct allocations; reprint no second payment; later reversal reflected via linked correction.

### E09.06 — Penerima pembayaran

Original G | PROPOSED / OWNER REVIEW

UI penerima_pembayaran; user_ref; A | DB G receipt.issued_by ≠ original receiving cashier; derive authorized actor from shift/payment event; explicit snapshot if required | API [G] original receiving cashier vs receipt issuer snapshot missing explicit DTO/physical binding; derive verified source actor | Guard sumber: Cashier/processor dari payment source.

DTO / ownership / validation: Candidate /receivedByActorRef,/issuedByActorRef separate read-only snapshots from verified payment event and receipt issue event; noncash processor explicitly typed; no free cashier input.

Acceptance (NOT RUN): Receipt reissued by another cashier does not change original receipt-of-funds actor; audit preserved.

### E10.02 — Jenis reversal

Original G | PROPOSED / OWNER REVIEW

UI jenis_reversal; enum; W | DB G source reversal type spans void, credit, refund, allocation reversal, chargeback; separate aggregates/command, no generic reversal enum controlling all | API [G] no generic reversal type should control all aggregates; explicit command discriminator/UI mapping and chargeback path review | Guard sumber: void/credit_note/refund, masing-masing aturan.

DTO / ownership / validation: Separate typed commands for invoice void (preconditions), credit note, allocation reversal, refund request/approval/settlement and chargeback where supported; UI discriminator routes to owner; original effect ref, reason, expectedVersion and idempotency. No generic reversal endpoint or fabricated stock return; cap funding under lock.

Acceptance (NOT RUN): Issued invoice with payment cannot be silently voided; refund requires confirmed available funding net of disjoint allocations/reservations, concurrent requests cannot exceed cap; chargeback not refund.

### E10.10 — Nomor bukti transfer keluar

Original R | PROPOSED / OWNER REVIEW

UI outbound_payment_ref; string; K | DB C billing.refund_request.provider_ref; authenticated outbound settlement evidence; bank proof private | API [R] verified provider refund reference/evidence; proof pointer and response path review; no raw bank details or fake transfer | Guard sumber: Wajib bila refund nontunai benar-benar dikirim.

DTO / ownership / validation: Read /outboundSettlement {providerRef,verifiedAt,status,evidenceRef} from verified refund settlement; private proof, no raw bank details; pending/ambiguous distinct from actual sent/settled. Provider callback validated and deduped, finance review if evidence incomplete.

Acceptance (NOT RUN): Transfer reference alone not proof; ambiguous refund cannot be retried blindly; replay posts one net refund.

## FKTP, FKRTL and non-JKN funding strategy

Funding overlay from BPJS Docs13/14, Doc11 BX-04–08 and JKN-06–10; candidates, not new approved baseline fields. CAP: grain org/facility/contract/period/revision, verified roster/cutoff/hash, rate/adjustment version, expected vs confirmed payable vs net receipts separate; late input revises, no per-visit invoice. NC: eligible actual service + signed source + approved tariff/coverage and contract; case business key, immutable revision, requested/adjudicated/received amounts independent; PCare ACK not approval. FKRTL: verified SEP where required, signed clinical evidence and actual charges, versioned coder classification, exact SATUSEHAT Encounter/RME dependency when applicable, external E-Klaim grouping scheme/version and actual result; no fabricated grouper or code. INA_CBG/NON_INA_CBG/IDRG/OTHER_APPROVED candidate strategy tied to contract and effective period; authorized comparison/pilot is nonbillable parallel run, never duplicate submission. Correction creates approved case revision; finalize and submit exact revision only, ambiguous write readback/reconciliation, stale ACK rejected, verified inbound dedupe and separate purification/adjudication. ClaimResponse/Claim/Coverage ownership must follow verified active SATUSEHAT module/actor; no duplicate Claim emission by HOLISTIK. Apotek/PRB/NC/E-Klaim reimbursement attribution disjoint under approved benefit rules; no inference of official service eligibility, tariff, deadline, field cardinality or API route. Candidate worklist commands prepare case/period, review/approve, finalize, record verified adjudication, allocate remittance; owner/operationId and DTO review needed, no endpoints created.

Synthetic finance examples (IDR, not tariff or benefit rules). Capitation period expected 10,000,000, confirmed 9,800,000, received 9,500,000: confirmed outstanding 300,000, separate estimate variance 200,000. Noncapitation case requested 100,000, approved 80,000, received 50,000: outstanding approved 30,000, disallowed 20,000 not auto patient debt. Ordinary invoice 150,000 with two authorized payments 100,000 and 50,000: fully allocated once; no duplicate invoice/receipt on provider retry. These illustrate different grains and do not imply national reimbursement rules.

## BPJS, FHIR, ETL and sprint alignment

S02 payer/service/identifier master; S03 eligibility and authorization; S06–07 exact signed clinical source; S08 tariff/estimate/coverage/charge/invoice/discount/payment/receipt/refund/cash shift, shared local flow; S11 actual dispense feeds charge once; S13 referral/control; S14 finance ETL; S15 FHIR and RME dependency; S16 conditional FKTP/FKRTL reimbursement adapter; S17–19 audit, approval, security and recovery; S20 pilot. Doc39 BIL-01–10 and G42–49, VIS-06, INV-09, JKN-06–10 candidates; expected actual billable source vs posted charge independent grain, responsibility vs approved basis, invoice assignment, payment allocation, refund/credit/reservations, verified remittance and journal separately preaggregated as-of; no lot fanout or missing-as-zero before completeness. Funding bridge cap = effective confirmed amount minus net allocations, settled refunds, active refund reservations, deposit commitments and approved disjoint encumbrances (only complete authoritative inputs; no double subtraction or presumed zero). CE-161/162/166/167/170–178 billing/coverage owners; CE-241/242 external refs, CE-247–253 delivery; BX remains candidate extension. FR-025/026/027/031/032/042/064/065/067/074/079/082 contextual, exact per-field trace/EP C4; Account/ChargeItem/Invoice/Coverage/Claim/ClaimResponse conceptual only, not confirmed outbound mandate. EP TKK/PKP/PMKP candidate; verify official clinic accreditation and accounting policy.

## Synthetic acceptance

Synthetic acceptance (NOT RUN): E-Q01 versioned tariff/no historic repricing; E-Q02 unknown eligibility not auto-self-pay; E-Q03 charge source replay and split payer rounding; E-Q04 concurrent invoice assignment; E-Q05 same provider transaction across retries and duplicate callback; E-Q06 partial payment split receipts; E-Q07 refund concurrent cap and verified settlement; E-Q08 credit note vs physical stock return independence; E-Q09 cash shift actual vs expected and journal balance; E-Q10 capitation period receipts/revisions without per-visit AR; E-Q11 noncapitation approved partial, no automatic patient excess charge; E-Q12 FKRTL SEP/signed source/RME/grouping/approval gates and parallel scheme no double submit; E-Q13 ambiguous E-Klaim POST/readback and stale ACK; E-Q14 cross-tenant isolation and remittance dedupe. All fixtures design only, not added to executed coverage; authoritative tariffs/contracts and installed E-Klaim version unverified.

## Remaining work

96/123 G and 47/58 R reviewed. Remaining 27 G and 11 R in F01–F16 enterprise and integration. C4 field traceability and C5 readiness audit follow. Technical freeze OPEN; official provider contracts, applicable tariff, E-Klaim installed version and sandbox UAT not verified.