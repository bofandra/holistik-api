# Wave C5-B3 — Pharmacy, inventory, billing & financing dependency decisions

29 November 2026 | REVIEW, design-only. Continuation C5-B2 d880a5ab37ed04404acd9a5ea5a076f5ab1b2a26. Source: PR1 catalog pinned 6b42c999392d7df976e622a3ae7997dfe3779c97, C4 2C/2D and closure audit; Doc38/39/40/41 conceptual references. Dual Clinic Ready non-lab, enterprise. 25 pharmacy + 17 selected mastering catalog operations; 47 field dispositions (29 D + 18 E); seven exception packages CL-11–17 remain OPEN. Not an exact DTO diff, provider contract or technical freeze.

## 1. Proposed lifecycle decisions
Common guard: trusted tenant, actor, permission, assignment and capability from server context; aggregate expectedVersion and canonical idempotency hash; same key/same hash replay, divergent hash conflict; atomic local effects, audit and applicable outbox. No client authority for ledger, charge, settlement or external confirmation. All candidate payload names semantic only.

| Package / field | Proposed owner and candidate payload (not wire schema) | Transition and invariant |
|---|---|---|
| CL-11 P0 / D01.06 | Terminology + Pharmacy: mappingRef, sourceNamespace, sourceConceptRef, targetNamespace, targetConceptRef, releaseRef, effectivePeriod, verifiedEvidenceRef, expectedVersion. Reuse create/validate/activate/retire mapping. | Draft → validated → active → retired; one active mapping per approved scope/interval; resolve reviewTerminologyMapping alias without duplicate authority. Never treat KFA, SKU and BPJS code as interchangeable. |
| CL-12 P0 / D12.09 | Pharmacy/QA: verify preparation with preparationRevision, allocationRefs, scanEvidence[{lotRef, observedCode, scannedAt, evidenceRef}], result, expectedVersion. Actor from session. | Prepared → verified/rejected; wrong lot/expiry/BUD blocks verification; scans have no ledger effect. Separate async scan only if approved SOP requires it. |
| CL-13 P0 / D16.02 | Pharmacy/Inventory/Finance: candidate record correction {dispenseRef, sourceRevision, correctionKind, reasonCode, evidenceRefs, affectedEffectRefs, expectedVersion}; authorized review/post separate. Existing physical return remains distinct. | Proposed → reviewed → approved → posted/rejected. Preserve original; compensate only verified incorrect effects; correction never implies physical receipt, credit, refund or reimbursement reversal. |
| CL-14 P1 conditional / D17.08 | Pharmacy/Safety: existing ADR review plus verified externalReportRef, target, reportRevision, evidenceRef, verifiedAt. External provider wire deferred. | Suspected ADR → reviewed; external report unsubmitted/unknown/confirmed separately; no synthetic MESO ACK. Disabled unless approved capability. |
| CL-15 P0 / D20.08 | Inventory/Security: candidate access reconciliation {accessEventRef, ledgerSnapshotRef, cutoffAt, observedQtyBase, varianceReason, evidenceRefs, expectedVersion}. | Pending → matched/variance → investigated; authorized adjustment through existing stock-count owner only. Historical occupancy, tenant and warehouse scope pinned. |
| CL-16 P0 / E04.07 | Billing/Coverage: candidate release pricing hold {chargeRef, priceRevision, calculationRef, evidenceRef, expectedVersion}; responsibility hold release binds coverageDecisionRevision and allocation. | Independent pricing/responsibility holds; authorize each release, atomically reprice before issue. Unknown is not zero or self-pay; issued invoice uses compensation rather than repricing in place. |
| CL-17 P0 / E10.02 | Finance/Cashier: candidate allocation reversal {allocationRef, sourceRevision, amountMinor, currency, reason, evidenceRef, expectedVersion}; separate chargeback case binds provider transaction and verified settlement evidence. | Reversal, void, credit, refund and chargeback distinct; confirmed funds cap under lock; immutable compensation; no generic reverse command, no blind remote retry. |

## 2. Actual draft catalog inventory
| Catalog | operationId | Method/path | Trace / permission |
|---|---|---|---|
| pharmacy | holistikSearchPrescribableDrugs | GET /pharmacy/drug-products | TR-08-01 / prescription.read |
| pharmacy | createPrescriptionDraft | POST /pharmacy/prescriptions/drafts | TR-08-01 / prescription.write |
| pharmacy | holistikUpdatePrescriptionDraft | PATCH /pharmacy/prescriptions/{id}/draft | TR-08-01 / prescription.write |
| pharmacy | holistikGetPrescription | GET /pharmacy/prescriptions/{id} | TR-08-01 / prescription.read |
| pharmacy | placePrescription | POST /pharmacy/prescriptions/{id}/place | TR-08-01 / prescription.place |
| pharmacy | holistikAmendPlacedPrescription | POST /pharmacy/prescriptions/{id}/amendments | TR-08-01 / prescription.place |
| pharmacy | holistikCancelRemainingPrescription | POST /pharmacy/prescriptions/{id}/cancel-remaining | TR-08-01 / prescription.place |
| pharmacy | holistikGetPrescriptionCopy | GET /pharmacy/prescriptions/{id}/authorized-copy | TR-08-01 / prescription.read |
| pharmacy | holistikListPharmacyWorklist | GET /pharmacy/worklist | TR-08-02 / pharmacy.review |
| pharmacy | reviewPrescription | POST /pharmacy/prescriptions/{id}/review | TR-08-02 / pharmacy.review |
| pharmacy | holistikResolveMedicationAlert | POST /pharmacy/medication-alerts/{id}/resolve | TR-08-02 / clinical.cds.review |
| pharmacy | holistikApproveMedicationOverride | POST /pharmacy/medication-alerts/{id}/approve-override | TR-08-02 / pharmacy.safety.approve |
| pharmacy | holistikListMedicationAlerts | GET /pharmacy/prescriptions/{id}/alerts | TR-08-02 / pharmacy.review |
| pharmacy | holistikRecordMedicationSafetyCheck | POST /pharmacy/prescriptions/{id}/safety-checks | TR-08-02 / pharmacy.safety.check |
| pharmacy | holistikListFEFOOptions | GET /pharmacy/prescriptions/{id}/lot-options | TR-08-03 / dispense.prepare |
| pharmacy | prepareRx | POST /pharmacy/prescriptions/{id}/preparations | TR-08-03 / dispense.prepare |
| pharmacy | holistikVerifyPreparation | POST /pharmacy/preparations/{id}/verify | TR-08-03 / dispense.prepare.verify |
| pharmacy | holistikGetDispenseLabel | GET /pharmacy/preparations/{id}/label | TR-08-03 / dispense.prepare |
| pharmacy | holistikCancelPreparation | POST /pharmacy/preparations/{id}/cancel | TR-08-03 / dispense.prepare |
| pharmacy | holistikCreateCompoundBatch | POST /pharmacy/preparations/{id}/compound-batches | TR-08-03 / pharmacy.compound |
| pharmacy | holistikRecordCompoundProduction | POST /pharmacy/compound-batches/{id}/record-production | TR-08-03 / pharmacy.compound |
| pharmacy | holistikReleaseCompoundBatch | POST /pharmacy/compound-batches/{id}/release | TR-08-03 / pharmacy.compound.verify |
| pharmacy | dispensePrescription | POST /pharmacy/dispenses | TR-08-04 / pharmacy.dispense |
| pharmacy | holistikGetDispense | GET /pharmacy/dispenses/{id} | TR-08-04 / pharmacy.dispense.read |
| pharmacy | holistikGetPrescriptionFulfillment | GET /pharmacy/prescriptions/{id}/fulfillment | TR-08-04 / pharmacy.dispense.read |
| mastering | holistikListTerminologyReleases | GET /terminology/releases | mastering / review |
| mastering | holistikSearchConcepts | GET /terminology/concepts | mastering / review |
| mastering | holistikValidateConcept | POST /terminology/validate | mastering / review |
| mastering | holistikListMappings | GET /terminology/mappings | mastering / review |
| mastering | holistikCreateMapping | POST /terminology/mappings | mastering / review |
| mastering | holistikValidateMapping | POST /terminology/mappings/{id}/validate | mastering / review |
| mastering | holistikActivateMapping | POST /terminology/mappings/{id}/activate | mastering / review |
| mastering | holistikRetireMapping | POST /terminology/mappings/{id}/retire | mastering / review |
| mastering | holistikListDrugProducts | GET /drug-products | mastering / review |
| mastering | holistikCreateDrugProduct | POST /drug-products | mastering / review |
| mastering | holistikPatchDrugProduct | PATCH /drug-products/{id} | mastering / review |
| mastering | holistikActivateDrugProduct | POST /drug-products/{id}/activate | mastering / review |
| mastering | holistikDeactivateDrugProduct | POST /drug-products/{id}/deactivate | mastering / review |
| mastering | holistikListTariffs | GET /tariff-versions | mastering / review |
| mastering | holistikCreateTariff | POST /tariff-versions | mastering / review |
| mastering | holistikPublishTariff | POST /tariff-versions/{id}/publish | mastering / review |
| mastering | holistikResolveTariff | GET /tariffs/resolve | mastering / review |

- TR-08-01: prescribe against authorized drug/formulary release; exact signed prescription revision, partial cancellation never overwrites actual handover.
- TR-08-02: alerts, clinical override and independent safety review pinned to Rx/rule version; acknowledgement not treatment or authorization.
- TR-08-03: FEFO lot allocation and reservation; preparation/verification/BUD and compound production separate. Consume inputs at production and output at handover; no duplicate input issue.
- TR-08-04: actual handover atomic with verified stock and reservation effects, audit/outbox; line-level charge grain distinct from lot-level ledger; idempotent partial fulfillment. External dispense evidence never changes local stock.
- Mastering: SKU, formulary, terminology and tariffs one owner each; effective release and scope; historical signed/issued data immutable. Tariff publish and mapping aliases remain review items.
- Doc40/Doc30-only operations (including counseling, return, MESO, inventory, billing and financing) are text owners, not PR1 catalog routes. No route or operationId assigned to candidate lifecycle. C4 original 47 field rows below retain classification and evidence.

## 3. Exact field crosswalk from C4 (not additional endpoints)
| ID | Original | Disposition | Existing owner candidate | DTO/validation decision | Synthetic acceptance |
|---|---|---|---|---|---|
| D01.04 | R | DTO | PR1 holistikCreateDrugProduct | ingredients[].strength typed decimal numerator/denominator and units; positive denominator, derived display only. | Zero denominator rejected; two strengths distinct. |
| D01.06 | R | PARTIAL | PR1 holistikListDrugProducts; holistikCreateMapping/ValidateMapping/ActivateMapping; parent reviewTerminologyMapping alias unresolved | Read externalMappings with namespace/release/status; one terminology authority; no second editable KFA. | Unmapped SKU usable locally if approved; applicable FHIR blocked. |
| D01.08 | R | DTO | PR1 holistikListDrugProducts | Mapping release/version/sourceRef, verifiedAt in projection; exact revision pinned at dispatch. | Mapping update does not rewrite sent revision. |
| D01.10 | G | DTO | PR1 holistikCreateDrugProduct | manufacturer reference or verified display/provenance optional; not SKU identity. | Unknown stays unknown. |
| D02.01 | G | DTO | PR1 holistikCreateFormulary | name max150 on stable definition, code unchanged; revision retains historical label. | Scoped duplicate code denied. |
| D02.09 | G | DTO | PR1 holistikCreateFormulary | scopes typed unitId OR serviceId; effective intervals; org-wide explicit. | Wrong org rejected; coverage not implied. |
| D04.01 | R | REUSE | Doc40 API27 listStockBalances | Existing drugProductId filter; response must identify SKU grain, verify actual row schema. | No write through projection. |
| D04.02 | R | DTO | Doc40 API27 listStockBalances | Existing locationId filter; stockLocationId vs physical location relation explicitly resolved. | Cross-tenant warehouse denied. |
| D04.03 | R | DTO | Doc40 API27 listStockBalances | Existing lotId filter; lotId and lotNumber in row, exact product/location grain. | Same batch number on different SKU distinct. |
| D04.07 | R | DTO | Doc40 API27 listStockBalances | Existing onHandQty/reservedQty/availableQty; add held quantity with nonoverlap or explicit overlap rule, asOf and baseUnit. | Hold/reservation not double deducted. |
| D06.02 | G | DTO | Doc40 API27 holistikStartStockCount | countWindow startAt/endAt; separate immutable cutoffAt derived at snapshot; lock scoped freeze. | Overlap conflict; late movement reconciled. |
| D07.10 | G | DTO | Doc40 API27 holistikPostDisposition | destructionReportNo at actual destruction post, not create/approve; private evidence and scoped uniqueness. | Approval alone not decrement; post once. |
| D10.01 | R | DTO | PR1 holistikListMedicationAlerts | Existing prescription path; projection prescriptionRevisionNo and ruleVersion; resolve from parent. | Stale alert cannot release changed Rx. |
| D10.03 | G | DTO | PR1 holistikListMedicationAlerts | subjects typed line/ingredient/allergy revision references generated by CDS, no arbitrary client subjects. | Unrelated allergy reference denied. |
| D12.05 | G | DTO | PR1 prepareRx; holistikRecordCompoundProduction | Compound actual BUD already documented; noncompound beyondUseAt/budBasisRef conditional; no default expiry. | Expired/BUD-exceeded prep blocked. |
| D12.06 | R | DTO | PR1 holistikGetDispenseLabel | Private immutable label snapshot/revision, generated from exact reviewed prescription/prep; authorized retrieval. | Stale label invalidated; wrong patient denied. |
| D12.09 | G | PARTIAL | PR1 prepareRx / holistikVerifyPreparation | Allocation and independent verification exist; confirm atomic scan evidence within verify command if SOP allows; separate scan lifecycle only if asynchronous audit needed; no new operationId. | Wrong lot prevents verification; repeat scan no stock post. |
| D13.01 | R | REUSE | PR1 holistikCreateCompoundBatch | Existing preparation parent resolves signed Rx and line revision; server validates compound context. | Stale or noncompound preparation rejected. |
| D13.04 | G | DTO | PR1 holistikCreateCompoundBatch / holistikRecordCompoundProduction | Preserve actual entered qty/unit with base qty and pinned conversion version at plan and production as applicable. | Invalid dimension/version rejected; materials consumed once. |
| D14.09 | G | DTO | PR1 dispensePrescription / holistikCancelRemainingPrescription | lines[].partialReason required below remaining where applicable; separate existing cancellation, not implicit. | 30→20→10; replay 20 no extra effect. |
| D14.11 | G | DTO | PR1 dispensePrescription | receiptAckRef optional/conditional private proof; actual recipient/time existing; signature not automatically acknowledgement. | Missing required evidence handled per SOP; no invented receipt. |
| D15.09 | R | REUSE | Doc40 holistikRecordMedicationCounseling + PR1 holistikRecordEducation | Existing educationEventId and shared accommodation/languageCode; link exact revision; avoid duplicate communication event. | Interpreter recorded once; scope verified. |
| D15.10 | G | DTO | PR1 holistikRecordEducation | Existing methodCode and understandingStatus; add explicit comprehensionMethodCode only if method taxonomy cannot distinguish delivery from teach-back; pin policy/revision. | Printed leaflet not proof of successful teach-back. |
| D16.02 | G | MISSING | Doc40 createDispenseReturn, holistikReviewDispenseReturn, holistikApproveDispenseReturn, holistikPostDispenseReturn | Physical return existing; separate record void/correction lifecycle missing; correctionKind cannot turn erroneous entry into physical return. Preserve original, compensate verified effects, owner approval. | Record correction never invents returned stock or refund. |
| D17.08 | G | PARTIAL | Doc40 holistikReportAdverseDrugReaction / holistikReviewAdverseDrugReaction | Local suspected ADR and review exist; verified externalReportRef via authorized register and exact revision; official send/receipt contract unconfirmed. | Draft MESO not submission; ambiguous stays unknown. |
| D18.02 | G | DTO | Doc40 reportSafetyIncident / holistikLinkIncidentSource | Typed medicationProcessStage on shared source linkage, restricted evidence, no duplicate D18/F incident. | Incident never overwrites medication event. |
| D19.01 | R | DTO | Doc40 holistikListEmergencyKits | Existing unit filter, readiness; include kitId, stockLocationId, unitId; identity distinct from physical location. | Two kits same location remain distinct. |
| D20.02 | G | DTO | Doc40 holistikRecordStorageCondition / holistikAssessStorageExcursion / holistikRecordControlledAccess | Existing location, affectedLotIds and optional lotId; occupancySnapshotRef at measuredAt, audit late readings; controlled access exact lot where applicable. | Moved lot traced by historical occupancy, not current balance. |
| D20.08 | G | MISSING | Doc40 holistikRecordControlledAccess / holistikListControlledAccess / approveStockCount | Access log and movementRef exist; independent access-to-ledger reconciliation decision/evidence lifecycle not explicit; candidate accessEventRef, ledgerSnapshotRef, observedQtyBase, varianceReason, evidenceRef; approved adjustment separate. | Discrepancy opens investigation; no direct balance rewrite. |
| E01.01 | G | DTO | PR1 holistikCreateTariff / holistikPublishTariff | Stable tariffCode + pricingUnitConceptId; immutable version, effective interval, explicit predecessor; do not add second tariff master. Publish alias Doc30 publishTariff unresolved. | Reject overlapping approved version for same scope. |
| E01.10 | R | DTO | PR1 holistikListTariffs | Read family/version/supersedesVersionId and asOf; prior same-family approved revision derived; preserve historical amounts. | Cross-family/cyclic predecessor denied; issued invoice unchanged. |
| E02.08 | R | DTO | Doc30 holistikCreateCostEstimate / holistikCommunicateEstimate | Optional estimateNote, line explanation, server disclaimerSnapshot and validity; communication actual; not a coverage guarantee. | Expired estimate not posted; unknown benefit stays unknown. |
| E03.05 | G | DTO | Doc30 holistikGetCoverageDecision | Read benefitLimit with scope, period, currency, amountMinor, optional remaining, evidence and verifiedAt only when authoritative; null unknown. | Absent or stale limit cannot authorize service. |
| E03.06 | G | DTO | Doc30 holistikRecordCoverageDecision / holistikPreviewInvoice | Versioned rule preview in basis points; amounts authoritative in charge_responsibility; exact rounding, unresolved residual held, not auto self-pay. | Allocation never exceeds charge; unknown coverage never creates patient debt. |
| E03.08 | R | DTO | Doc30 holistikGetCoverageDecision / holistikRecordCoverageDecision | Read contract ID/revision/effective interval/funding regime; server resolves contract as of service; no free override. | Wrong-org/inactive contract denied; history pinned. |
| E04.07 | G | PARTIAL | P22 createCharge; Doc30 holistikListEncounterCharges / holistikPostChargeAdjustment | Separate pricing/responsibility holds and evidence. Existing pending_price and compensation are not proven hold-release/reprice lifecycle; verify atomic repricing and authorization, no fabricated zero. | Care completion independent; unresolved financial item held. |
| E04.08 | R | DTO | Doc30 holistikRecordCoverageDecision / holistikPreviewInvoice | Read responsibilityId, debtorKind/ref, amountMinor, currency and decisionRevision; server derives; no uncontrolled debtor edit. | Mixed payer allocation reconciles without duplicate charge. |
| E05.03 | G | DTO | Doc30 holistikRequestChargeAdjustment / holistikApproveChargeAdjustment / holistikPostChargeAdjustment | Typed itemRef oneOf service or drug, actual source evidence + price revision; approved manual exception, maker-checker, no fabricated clinical source. | Duplicate actual source or invalid item denied. |
| E05.04 | G | DTO | Doc30 holistikRequestChargeAdjustment / holistikPostChargeAdjustment | Typed quantity/unit/pricing basis; requestedDeltaMinor remains monetary delta; server recomputes immutable calculation. | Invalid dimension or conflicting delta rejected. |
| E06.10 | R | DTO | Doc30 holistikPreviewInvoice; P23 issueInvoice | Typed responsibility allocations and revision; group by debtor/currency under locks; preserve legacy read shape until migration; no opaque JSON write authority. | Concurrent issue and stale preview cannot invoice same allocation twice. |
| E08.06 | R | DTO | P24 allocatePayment; Doc30 holistikGetPayment / holistikOpenCashierShift | Read actor from authorized shift or payment confirmation event; separate gateway processor; no client impersonation. | Cash without active shift denied; callback not cashier. |
| E08.09 | R | DTO | Doc30 holistikGetPayment / holistikReceivePaymentCallback | Read configured provider connection/env and verified transaction reference; no raw secret or bank detail. | Replayed transaction no duplicate funding; wrong env held. |
| E08.10 | G | REUSE | P24 allocatePayment; Doc30 holistikReceivePaymentCallback | Doc30 already requires Idempotency-Key + request hash; bind shared CE-255 candidate record after schema review; separate provider transaction uniqueness and source event. No new endpoint. | Same key same hash once; changed hash conflict; ambiguous payment remains pending. |
| E09.02 | R | DTO | Doc30 holistikGetPaymentReceipt / holistikIssuePaymentReceipt | Read immutable invoiceRefs and allocation snapshot; existing single-invoice shape preserved until versioned compatibility; confirmed funding only. | Split receipt once; reprint no additional payment. |
| E09.06 | G | DTO | Doc30 holistikIssuePaymentReceipt / holistikGetPaymentReceipt | Read receivedByActorRef vs issuedByActorRef from distinct events; processor typed for noncash. | Reissue cannot change original receiving actor. |
| E10.02 | G | PARTIAL | Doc30 holistikVoidInvoice / holistikRequestCreditNote / holistikPostCreditNote; P28 requestRefund + holistikApproveRefund / holistikExecuteRefund | Reuse explicit void, credit and refund; allocation reversal described but no exact route/ID; chargeback lifecycle absent as explicit contract. No generic reversal enum/endpoint. Separate original refs, caps, expectedVersion and funding lock. | Paid invoice cannot silently void; refund cannot exceed confirmed available funds; chargeback distinct. |
| E10.10 | R | DTO | Doc30 holistikGetRefund / holistikExecuteRefund | Verified outbound settlement evidence, status and verifiedAt; reference alone not proof; pending/ambiguous not settled. | Replay posts one refund; no blind retry. |

## 4. Profile and financial source separation

| Profile | Local clinical/stock/finance source | BPJS boundary |
|---|---|---|
| Non-JKN | Same Rx, actual dispense, stock ledger, charge/responsibility, invoice and verified receipt | No JKN dispatch; SATUSEHAT independently applicable |
| FKTP JKN | Same clinical and finance source; CAP period facility/contract/revision distinct from eligible NC actual service | PCare and PRB/Apotek only where official capability and contract permit; no per-visit CAP claim; no default SEP |
| FKRTL JKN | Same local source; separate authorization/SEP, coding/grouper result, reimbursement case and exact revision | Applicable VClaim/SEP and reimbursement channel subject to verified rules; no automatic approval from SEP or local invoice; no assumed INA-CBG/IDRG applicability |

One Shared Billing Engine: actual source → charge → coverage/responsibility → invoice → confirmed funding → allocation; reimbursement case/revision → adjudication → remittance → independently matched settlement. Preserve pending/unknown and suspense; no automatic patient debt, no cash settlement from claim ACK. Payer allocation must prevent overlapping reimbursement for same covered effect under approved benefit rule. Care and clinical safety independent of payer outage.

Lineage candidates: Doc38 CE-120, CE-145/146, CE-241/242, CE-247, CE-255; BX-04–08 and Doc39 RX/INV/BIL + JKN-06–10. Pin org, source event/line/revision, lot/location/bucket, conversion version, chargeable line, contract/revision, claim revision and settlement reference. Preaggregate independent grains before joining; compare as-of watermarks, never count attempts as transactions. CE-247 sole delivery authority; fenced lease, exact revision ACK, ambiguous response reconciled before retry, authenticated inbound dedupe. Physical staging and event schemas pending. No provider payload fields or URLs proposed.

FHIR candidates Medication/MedicationRequest/MedicationDispense and Coverage/Claim/ClaimResponse only where approved active SATUSEHAT profile and authorized publisher apply; clinical truth is not claim coding. Accreditation evidence signed prescription, CDS/verification, lot/expiry trace, return/disposition, ledger reconciliation, financial receipts and audit. Exact official EP and PRD/FR binding pending; C4 billing trace TR-10-01–12 / FR-025/026/065/077 retained. Sprint consumers S08 billing, S09 master, S10 Rx, S11 dispense, S12 stock, S14 ETL, S15 FHIR, S16 BPJS, S17–20 quality/security/recovery/financing UAT; Wave D only after review.

## 5. Synthetic acceptance fixtures (NOT RUN)
| Fixture | Case | Expected |
|---|---|---|
| B3-01 / CL-11 | Mapping SKU/KFA/BPJS namespace mismatch | Reject target mapping; local permitted care unaffected |
| B3-02 / CL-11 | Overlapping active mappings for same target scope | Reject conflicting activation; previous release preserved |
| B3-03 / CL-11 | Mapping changes after delivery queued | Original payload revision remains pinned; new delivery only via approved revision |
| B3-04 / CL-11 | Alias reviewTerminologyMapping vs validate/activate | No new editable owner; alias compatibility unresolved until reviewed |
| B3-05 / CL-12 | Wrong lot, expired lot or BUD | Verification rejected; zero stock effect |
| B3-06 / CL-12 | Duplicate scan evidence and repeated verify | Same outcome, no duplicate evidence/post |
| B3-07 / CL-12 | Verifier is preparer when independent check required | Reject; no dispense authorization |
| B3-08 / CL-12 | Preparation revised after verification | Prior proof stale; reverify exact revision |
| B3-09 / CL-13 | Erroneous dispense entry with no physical handover | Correction with proven compensation only; no fictitious return |
| B3-10 / CL-13 | Actual return of dispensed medicine | Physical return workflow; disposition/quarantine decision; financial review separate |
| B3-11 / CL-13 | Partial return exceeds actual eligible quantity | Reject under lock; preserve original |
| B3-12 / CL-13 | Correction after claim ACK | New claim review revision; ACK remains original |
| B3-13 / CL-13 | Compensation replay | Each original effect compensated at most eligible amount |
| B3-14 / CL-14 | Local suspected ADR recorded, report channel disabled | Local safety review remains; no external send |
| B3-15 / CL-14 | External reference not verified | Status unknown; no report confirmation |
| B3-16 / CL-14 | Confirmed authorized report reference | Pin exact ADR revision, source and verified time |
| B3-17 / CL-15 | Controlled access event without ledger movement | Investigate; no automatic stock adjustment |
| B3-18 / CL-15 | Concurrent movement after reconciliation cutoff | Use snapshot and subsequent movements separately |
| B3-19 / CL-15 | Unauthorized warehouse access | Deny evidence access and write |
| B3-20 / CL-15 | Variance approved through stock count owner | Post separate adjustment once with maker-checker |
| B3-21 / CL-16 | No price or expired price at service | Pricing hold, not zero charge |
| B3-22 / CL-16 | Coverage unknown or provider timeout | Responsibility hold; no default patient debt |
| B3-23 / CL-16 | Approved price but responsibility unresolved | Only pricing hold released; no invoice unresolved responsibility |
| B3-24 / CL-16 | Stale revision/release of hold | Reject conflict; preserve state |
| B3-25 / CL-16 | Split allocation exceeds charge or currency mismatch | Reject; exact minor-unit reconciliation |
| B3-26 / CL-17 | Paid invoice void attempt | Use applicable credit/refund; reject destructive void |
| B3-27 / CL-17 | Two concurrent refund/chargeback requests | Lock funding; combined available amount not exceeded |
| B3-28 / CL-17 | Allocation reversal after receipt issued | New immutable compensation; original receipt preserved |
| B3-29 / CL-17 | Ambiguous refund response | Reconcile verified evidence before retry |
| B3-30 / CL-17 | Chargeback distinct from voluntary refund | Separate event, case and settlement proof |
| B3-31 / cross-domain | Non-JKN dispense | No JKN delivery; eligible SATUSEHAT independent |
| B3-32 / cross-domain | FKTP PCare and PRB overlap | Only authorized applicable benefit allocation; no double reimbursement |
| B3-33 / cross-domain | FKRTL SEP verified but medicine not dispensed | No actual dispense event or medicine charge from SEP |
| B3-34 / cross-domain | External pharmacy handover | No local warehouse decrement; external evidence separately verified |
| B3-35 / cross-domain | Partial 30 prescribed, 20 handed over, 10 remaining | Replay 20 no duplicate; remaining 10 separately fulfilled/cancelled |
| B3-36 / cross-domain | Compound 2 ingredient lots to one finished batch | Consume ingredients at production, output at handover; no double issue |
| B3-37 / cross-domain | Same dispense line across multiple lots | One chargeable line; ledger per lot, no charge fanout |
| B3-38 / cross-domain | Provider ACK after correction/revision | Only matching delivery item updated, no clinical/financial rewrite |
| B3-39 / cross-domain | Claim approved but remittance missing | Not paid; outstanding based on verified settlement |
| B3-40 / cross-domain | Unmatched remittance | Suspense until matched; no automatic settlement |
| B3-41 / cross-domain | As-of stock/charge/claim report with two attempts | Preaggregate distinct grains, no quantity or amount multiplication |
| B3-42 / cross-domain | Cross-tenant source or provider credential from browser | Deny; audit sanitized; no provider secrets |

## 6. Handoff and release gates
FE: distinct preparation, handover, return, correction, holds, funding, claim and delivery statuses; show exact evidence, remaining quantity, unresolved coverage and maker-checker queues. BE: enforce aggregate ownership and concurrency; transactional ledger effects/audit/outbox and exact version; deny duplicate reimbursement and cross-scope access. 42 new design fixtures NOT RUN, not a cumulative distinct test count. CC-01–07, IMP-06/08 and all CL packages remain OPEN pending actual owner approval, schema compatibility, physical staging/event binding, provider and FHIR/EP verification, sandbox/UAT. No OpenAPI/Postman/DDL/runtime/main change, no merge. Next C5-B4 enterprise CL-18–20, then C5-C integration physical mapping and C5-D release gates.
