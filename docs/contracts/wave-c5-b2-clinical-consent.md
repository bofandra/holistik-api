# Wave C5-B2 — Clinical & Consent dependency decisions
Status REVIEW / 29 November 2026. Phase 1 dual Clinic Ready, non-lab internal, enterprise. Continuation C5-B1 d9e9439249f0cc3192c7a51127ea424f7449b2a5 and C4 2B/closure audit. Source actual draft PR1 catalog at 6b42c999392d7df976e622a3ae7997dfe3779c97; catalog entries are not production or published main endpoints. Scope: 122 distinct operations (33 assessment, 43 clinical, 42 referral, 4 visit-consent); 22 trace groups. This is a catalog-level proposed decision, not exact schema compatibility or provider validation.

## 1. Recommended lifecycle decisions (CL-05–10)
All IDs below are existing field/work package IDs; candidate commands are semantic names, not assigned operationIds or wire paths. Common mutation contract: trusted tenant and actor from server context, encounter/patient assignment, permission/capability, exact aggregate and expectedVersion; idempotency key bound to actor/scope and canonical request hash, replay returns prior result, divergent reuse conflict. Atomic state+audit+applicable outbox; readback with source revision, status and asOfAt. Reject stale writes, unknown scope and cross-tenant references. No credentials or raw clinical text in general logs. Owner roles proposed, not signoff.

| Package / IDs | Recommended owner and contract | Transition and constraints |
|---|---|---|
| CL-05 P0 / C01.14 C15.07 C15.12 | Clinical/Nursing; shared action/handover aggregate. Candidate record actual action {sourceType,sourceId,sourceRevision,actionCode,effectiveAt,evidenceRefs}; handover {actionRef,recipientRef,summaryRef,offeredAt}; receipt {handoverRef,receivedAt,disposition,expectedVersion}. Reuse screening followup only for real screening; reuse escalation transition when valid. | action planned != performed; handover offered -> received/declined/cancelled; actual actor and receiving actor separately authorized. No provider ACK as clinical receipt; no copy of sensitive summary. |
| CL-06 P0 / C04.13 | Clinical/Pharmacy; candidate reconciliation review {encounterId, medicationRevisionRefs, discrepancyItems, decisionCode, reviewedAt, evidenceRefs, expectedVersion}. Each discrepancy links exact source and decision/action. | draft -> reviewed_unresolved / reconciled; superseded on material input change, not silent completion. History/allergy review not reconciliation; unresolved requires explicit review/escalation, not auto discontinuation. |
| CL-07 P0 / C10.09 | Clinical/Care Plan; candidate activity disposition {activityId, planRevision, disposition: skipped/cancelled, reasonCode, effectiveAt, expectedVersion}. Reuse complete only with actual performedRef. | planned/in_progress -> skipped/cancelled only if no conflicting actual completion; completed immutable, correction through appropriate actual owner; no charge/stock for skip. |
| CL-08 P0 / C14.06 C14.07 C14.08 C14.09 | Clinical/Consent/Privacy; reuse createConsentActionProposed and procedure explanation when scope exact. Candidate general/refusal explanation {scopeType, scopeId, scopeRevision, templateRevision, alternatives, consequences, comprehensionStatus, recipientRef, explainedAt, evidenceRef}; explainer from auth context. | explanation immutable revision; accepted/declined/revoked separate actions with effectiveAt. Verify authorized recipient, applicable scope and policy at action time. Missing evidence triggers SOP review, never converts refusal to consent. Emergency exception documented independently only per approved policy, never fabricated consent. Treatment consent != payer authorization != disclosure consent. |
| CL-09 P1 conditional / C20.11 | RM/Security; disable public certificate verification by default. If enabled candidate issue/verify/revoke token lifecycle bound to exact issued certificate revision, expiry, hashed high-entropy token, minimal approved projection, rate limits. | issued -> expired/revoked; revoke certificate invalidates token; no patient identifiers, diagnoses, raw tokens in logs, or enumerable search. No endpoint when disabled. |
| CL-10 P1 / C22.10 | Clinical/Follow-up; candidate cancel {followupId, reasonCode, effectiveAt, expectedVersion}; retain linked instruction and source revision. | pending -> cancelled; actual completion separate; no cancel of completed via this command, no physical deletion or fabricated attendance; notify when applicable and trace separately. |

## 2. Existing operation inventory and compatibility decisions
Paths below are verbatim catalog paths, not claims about deployed base URL. Apply trace-group guard to every listed operation. GET is projection only; mutation uses applicable state/permission guard. Exact DTO changes, compatibility migration and owner acceptance remain pending.
| Catalog | operationId | Method/path | Trace |
|---|---|---|---|
| assessment | saveNursingAssessment | POST /nursing/assessments | TR-05-01 |
| assessment | holistikGetNursingAssessment | GET /nursing/assessments/{id} | TR-05-01 |
| assessment | holistikUpdateNursingAssessment | PATCH /nursing/assessments/{id} | TR-05-01 |
| assessment | holistikSignNursingAssessment | POST /nursing/assessments/{id}/sign | TR-05-01 |
| assessment | holistikAddNursingAssessmentAddendum | POST /nursing/assessments/{id}/addenda | TR-05-01 |
| assessment | holistikListEncounterAssessments | GET /encounters/{id}/assessments | TR-05-01 |
| assessment | recordObservation | POST /clinical/observations | TR-05-02 |
| assessment | holistikRecordObservationBatch | POST /clinical/observations/batch | TR-05-02 |
| assessment | holistikListObservations | GET /encounters/{id}/observations | TR-05-02 |
| assessment | holistikListObservationRevisions | GET /clinical/observations/{id}/revisions | TR-05-02 |
| assessment | holistikAmendObservation | POST /clinical/observations/{id}/amendments | TR-05-02 |
| assessment | holistikVoidObservation | POST /clinical/observations/{id}/entered-in-error | TR-05-02 |
| assessment | holistikDeriveBMI | POST /clinical/observations/derive-bmi | TR-05-02 |
| assessment | holistikListApplicableInstruments | GET /screening-instruments | TR-05-03 |
| assessment | holistikCreateScreening | POST /clinical/screenings | TR-05-03 |
| assessment | holistikUpdateScreening | PATCH /clinical/screenings/{id} | TR-05-03 |
| assessment | holistikFinalizeScreening | POST /clinical/screenings/{id}/finalize | TR-05-03 |
| assessment | holistikCorrectScreening | POST /clinical/screenings/{id}/corrections | TR-05-03 |
| assessment | holistikCreateScreeningFollowup | POST /clinical/screenings/{id}/followups | TR-05-03 |
| assessment | holistikCompleteScreeningFollowup | POST /screening-followups/{id}/complete | TR-05-03 |
| assessment | holistikListCDSEvaluations | GET /encounters/{id}/cds-evaluations | TR-05-06 |
| assessment | holistikAcknowledgeCDS | POST /cds-evaluations/{id}/acknowledge | TR-05-06 |
| assessment | holistikListAllergies | GET /patients/{id}/allergies | TR-05-04 |
| assessment | holistikCreateAllergy | POST /patients/{id}/allergies | TR-05-04 |
| assessment | holistikReviseAllergy | POST /allergies/{id}/revisions | TR-05-04 |
| assessment | holistikRecordAllergyReview | POST /encounters/{id}/allergy-reviews | TR-05-04 |
| assessment | holistikListMedicationHistory | GET /patients/{id}/medication-history | TR-05-04 |
| assessment | holistikRecordMedicationHistory | POST /patients/{id}/medication-history | TR-05-04 |
| assessment | holistikReviseMedicationHistory | POST /medication-history/{id}/revisions | TR-05-04 |
| assessment | holistikListPatientHistory | GET /patients/{id}/history | TR-05-05 |
| assessment | holistikCreateHistoryEntry | POST /patients/{id}/history | TR-05-05 |
| assessment | holistikReviseHistoryEntry | POST /history-entries/{id}/revisions | TR-05-05 |
| assessment | holistikRecordHistoryReview | POST /encounters/{id}/history-reviews | TR-05-05 |
| clinical | createClinicalNote | POST /clinical/notes | TR-06-01 |
| clinical | holistikUpdateClinicalNote | PATCH /clinical/notes/{id} | TR-06-01 |
| clinical | holistikGetClinicalNote | GET /clinical/notes/{id} | TR-06-01 |
| clinical | holistikListClinicalNotes | GET /encounters/{id}/notes | TR-06-01 |
| clinical | recordDiagnosis | POST /clinical/diagnoses | TR-06-02 |
| clinical | holistikReviseDiagnosis | POST /clinical/diagnoses/{id}/revisions | TR-06-02 |
| clinical | holistikSetPrimaryDiagnosis | POST /encounters/{id}/diagnoses/set-primary | TR-06-02 |
| clinical | holistikListDiagnoses | GET /encounters/{id}/diagnoses | TR-06-02 |
| clinical | signClinicalNote | POST /clinical/notes/{id}/sign | TR-06-01 |
| clinical | holistikGetSignatureIntent | GET /clinical/signature-intents/{id} | TR-06-01 |
| clinical | addClinicalAddendum | POST /clinical/notes/{id}/addenda | TR-06-01 |
| clinical | holistikSignClinicalAddendum | POST /clinical/note-addenda/{id}/sign | TR-06-01 |
| clinical | createCarePlan | POST /clinical/care-plans | TR-06-03 |
| clinical | holistikActivateCarePlan | POST /clinical/care-plans/{id}/activate | TR-06-03 |
| clinical | holistikReviseCarePlan | POST /clinical/care-plans/{id}/revisions | TR-06-03 |
| clinical | holistikCompleteCareActivity | POST /care-activities/{id}/complete | TR-06-03 |
| clinical | holistikEvaluateCarePlan | POST /clinical/care-plans/{id}/evaluations | TR-06-03 |
| clinical | holistikListCarePlans | GET /encounters/{id}/care-plans | TR-06-03 |
| clinical | holistikCreateProcedureOrder | POST /clinical/procedures/orders | TR-06-04 |
| clinical | holistikSignProcedureOrder | POST /procedures/{id}/order | TR-06-04 |
| clinical | holistikAcceptProcedureOrder | POST /procedures/{id}/accept | TR-06-04 |
| clinical | holistikCancelProcedureOrder | POST /procedures/{id}/cancel | TR-06-04 |
| clinical | holistikRecordProcedureConsentExplanation | POST /procedures/{id}/consent-explanations | TR-06-05 |
| clinical | holistikStartProcedure | POST /procedures/{id}/start | TR-06-04 |
| clinical | recordPerformedProcedureProposed | POST /procedures/{id}/perform | TR-06-04 |
| clinical | holistikListProcedures | GET /encounters/{id}/procedures | TR-06-04 |
| clinical | holistikCreateEscalation | POST /encounters/{id}/escalations | TR-06-06 |
| clinical | holistikUpdateEscalation | POST /clinical/escalations/{id}/transitions | TR-06-06 |
| clinical | holistikRecordEducation | POST /encounters/{id}/educations | TR-06-06 |
| clinical | holistikRecordCounseling | POST /encounters/{id}/counseling | TR-06-06 |
| clinical | holistikListEducationHistory | GET /encounters/{id}/education-history | TR-06-06 |
| clinical | holistikPreviewClinicalSummary | POST /encounters/{id}/summaries/preview | TR-06-07 |
| clinical | holistikCreateClinicalSummary | POST /encounters/{id}/summaries | TR-06-07 |
| clinical | holistikSignClinicalSummary | POST /clinical/summaries/{id}/sign | TR-06-07 |
| clinical | holistikAmendClinicalSummary | POST /clinical/summaries/{id}/amendments | TR-06-07 |
| clinical | holistikListClinicalSummaries | GET /encounters/{id}/summaries | TR-06-07 |
| clinical | holistikCreateMedicalCertificate | POST /encounters/{id}/certificates | TR-06-07 |
| clinical | holistikIssueMedicalCertificate | POST /clinical/certificates/{id}/issue | TR-06-07 |
| clinical | holistikRevokeMedicalCertificate | POST /clinical/certificates/{id}/revoke | TR-06-07 |
| clinical | holistikCreateFollowup | POST /encounters/{id}/followups | TR-06-07 |
| clinical | holistikCompleteFollowup | POST /clinical/followups/{id}/complete | TR-06-07 |
| clinical | holistikPreviewEncounterClosure | GET /encounters/{id}/closure-check | TR-06-08 |
| clinical | completeOutpatientEncounter | POST /encounters/{id}/complete | TR-06-08 |
| referral | holistikListReferralPartners | GET /referral-partners | TR-07-01 |
| referral | holistikCreateReferralPartner | POST /referral-partners | TR-07-01 |
| referral | holistikUpdateReferralPartner | PATCH /referral-partners/{id} | TR-07-01 |
| referral | holistikVerifyReferralPartner | POST /referral-partners/{id}/verify | TR-07-01 |
| referral | holistikActivateReferralPartner | POST /referral-partners/{id}/activate | TR-07-01 |
| referral | holistikSuspendReferralPartner | POST /referral-partners/{id}/suspend | TR-07-01 |
| referral | holistikCreatePartnerCapability | POST /referral-partners/{id}/capabilities | TR-07-01 |
| referral | holistikCreatePartnerAgreement | POST /referral-partners/{id}/agreements | TR-07-01 |
| referral | holistikPublishPartnerAgreement | POST /referral-partner-agreements/{id}/publish | TR-07-01 |
| referral | createReferral | POST /referrals | TR-07-02 |
| referral | getReferral | GET /referrals/{id} | TR-07-02 |
| referral | holistikListEncounterReferrals | GET /encounters/{id}/referrals | TR-07-02 |
| referral | holistikUpdateReferralDraft | PATCH /referrals/{id} | TR-07-02 |
| referral | holistikIssueReferral | POST /referrals/{id}/issue | TR-07-02 |
| referral | holistikRecordReferralCommunication | POST /referrals/{id}/communications | TR-07-03 |
| referral | holistikTransitionReferral | POST /referrals/{id}/transitions | TR-07-03 |
| referral | holistikReviseReferral | POST /referrals/{id}/revisions | TR-07-02 |
| referral | holistikCloseReferral | POST /referrals/{id}/close | TR-07-03 |
| referral | holistikCreateReferralCandidateSession | POST /referrals/{id}/candidate-sessions | TR-07-02 |
| referral | holistikGetReferralCandidateSession | GET /referrals/{id}/candidate-sessions/{sessionId} | TR-07-02 |
| referral | holistikSubmitReferralCriteria | POST /referral-candidate-sessions/{id}/criteria-responses | TR-07-02 |
| referral | holistikListReferralCandidates | GET /referral-candidate-sessions/{id}/candidates | TR-07-02 |
| referral | holistikSelectReferralCandidate | POST /referral-candidate-sessions/{id}/select | TR-07-02 |
| referral | holistikQueueReferralDelivery | POST /referrals/{id}/deliveries | TR-07-07 |
| referral | holistikListReferralDeliveries | GET /referrals/{id}/deliveries | TR-07-07 |
| referral | holistikCreateExternalExamRequest | POST /referrals/{id}/exam-requests | TR-07-04 |
| referral | holistikOrderExternalExam | POST /external-exam-requests/{id}/order | TR-07-04 |
| referral | holistikListExternalExamRequests | GET /referrals/{id}/exam-requests | TR-07-04 |
| referral | holistikCreateClinicalFileUploadIntent | POST /clinical/files/upload-intents | TR-07-05 |
| referral | holistikFinalizeClinicalFileUpload | POST /clinical/files/{id}/finalize | TR-07-05 |
| referral | holistikGetClinicalFileStatus | GET /clinical/files/{id}/status | TR-07-05 |
| referral | recordExternalResultProposed | POST /referrals/{id}/external-results | TR-07-05 |
| referral | holistikVerifyExternalResultIdentity | POST /external-results/{id}/verify-identity | TR-07-05 |
| referral | holistikListExternalResults | GET /referrals/{id}/external-results | TR-07-05 |
| referral | holistikAccessExternalResultDocument | GET /external-results/{id}/document | TR-07-05 |
| referral | holistikReviseExternalResult | POST /external-results/{id}/revisions | TR-07-05 |
| referral | holistikRecordExternalResultTranscription | POST /external-results/{id}/transcriptions | TR-07-05 |
| referral | holistikVerifyExternalResultItem | POST /external-result-items/{id}/verify | TR-07-05 |
| referral | holistikReviewExternalResult | POST /external-results/{id}/reviews | TR-07-06 |
| referral | holistikSignExternalResultReview | POST /external-result-reviews/{id}/sign | TR-07-06 |
| referral | holistikListExternalResultReviews | GET /external-results/{id}/reviews | TR-07-06 |
| referral | holistikRecordExternalResultAction | POST /external-results/{id}/actions | TR-07-06 |
| visit | holistikListConsentTemplates | GET /consent-templates | TR-04-06 |
| visit | holistikRecordRightsCommunication | POST /registrations/{id}/rights-communications | TR-04-06 |
| visit | createConsentActionProposed | POST /consents/actions | TR-04-06 |
| visit | holistikListPatientConsents | GET /patients/{id}/consents | TR-04-06 |

- TR-05-01: Assessment: schema release, signed revision/addendum, positive risk links actual escalation or documented clinical exception; no invented screening.
- TR-05-02: Observation: exact value/unit/time/method/status, derived BMI source links; void/amend not overwrite; never infer missing values.
- TR-05-03: Screening: applicable instrument release, score derived, actual followup linked to real screening; no fabricated screening.
- TR-05-04: Allergy and medication history: review distinct from reconciliation; last dose precision, unknown explicit; CL-06.
- TR-05-05: History: restricted applicability and source; patient history not diagnosis or current encounter finding.
- TR-05-06: CDS: pin rule release and evidence; acknowledgement not treatment or resolution.
- TR-06-01: SOAP/CPPT: draft editable, sign exact revision, append signed addendum; author from session, no payer edits.
- TR-06-02: Diagnosis: exact coding release, role, certainty, revision; claim coding projection never overwrites diagnosis.
- TR-06-03: Care plan: planned vs actual; CL-07 skip/cancel explicit; no charge on skipped activity.
- TR-06-04: Procedure: order, actual performance, cancellation distinct; bind actual consent and execution evidence; idempotent actual source.
- TR-06-05: Procedure explanation: pin procedure order/revision and explanation; reuse only if refusal scope matches CL-08.
- TR-06-06: Escalation and education: actual action/receipt and recipient distinct from provider ACK; CL-05.
- TR-06-07: Summary/certificate/followup: signed source snapshot; CL-09/10 separate lifecycle; never publish all RME.
- TR-06-08: Closure: clinical completeness independent of payer, claim and delivery; exact snapshot hash and separate status projections.
- TR-07-01: Partner master: verified effective agreement and capability; never presume BPJS eligibility from partner master.
- TR-07-02: Referral: exact clinical reason, urgency, destination and signed revision; candidate search separate from issue and authorization.
- TR-07-03: Referral lifecycle: communication, clinical receipt, acceptance and closure distinct from technical ACK and SEP.
- TR-07-04: External exam: external order only; no internal laboratory workflow added.
- TR-07-05: External result: identity verify, private file scan and transcription provenance; no inferred verified clinical values.
- TR-07-06: External result review: exact source review/sign, actual action; late result creates new review/addendum, never overwrites signed note.
- TR-07-07: Referral delivery: queue exact revision via CE-247 only; separate target/variant and reconcile before retry.
- TR-04-06: Consent: template release, recipient authority, exact scope/effective period, separate patient care/refusal/disclosure/rights communication; CL-08.

## 3. Three-profile clinical export and lineage
| Clinical authority | Non-JKN | FKTP JKN | FKRTL JKN | SATUSEHAT candidate |
|---|---|---|---|---|
| Signed assessment/observation/diagnosis | Local care, no BPJS send | Applicable PCare visit/diagnosis fields only | Clinical evidence, only approved use case | Observation, Condition, AllergyIntolerance where approved |
| SOAP/signature/addendum | Local signed history | Selected actual source, no raw CPPT default | Exact evidence for coding/claim review, not adjudication | Approved use-case profile only |
| Care plan, procedure, consent | Scope-specific clinical records | Applicable performed service only | Actual clinical evidence for BX-05, authorization separately BX-02 | CarePlan/Procedure/Consent only when approved |
| Referral, external results, followup | Local verified referral | Applicable PCare referral under contract | Applicable VClaim/referral/control/SEP relationship only when verified | ServiceRequest/Task and applicable result profile only |
| Summary and closure | Independent clinical completion | Applicable visit close projection | Signed evidence snapshot BX-05; claim/financial status distinct | Encounter and approved summary profile |
Capability is determined per organization, visit, service, effective contract and payer, not facility label alone. Disabled/unverified mapping blocks only external delivery, not clinical care. No internal lab added. BX-02 separate payer authorization; BX-03 visit variant; BX-04/05 claim case/evidence revision; JKN-04/06/10 logical lineage to exact source only; physical fields/queries pending C5-C. CE-247 sole delivery authority, dependency DAG, fenced lease, exact revision payload/hash/ACK, inbound dedup, ambiguous result reconciliation, no blind replay. A signed addendum may produce new applicable delivery revision; prior ACK stays historical. Neither BPJS nor SATUSEHAT response can mutate signed clinical evidence. Minimize disclosure per target purpose and authorized policy.

## 4. FE/BE/QA handoff
FE: clinical worklist shows actual clinical status, consent scope/revision, risk/escalation and unresolved reconciliation; separate chips for payer authorization and delivery, not editable provider status. Draft/sign/addendum separate; skipped care or cancelled followup never shown as done. Missing mapping routes to integration worklist, not re-entry of clinical data. Certificate verification hidden unless enabled. BE: server guard permission/assignment/effective capability, single write owner, optimistic concurrency, immutable signed evidence, transactional outbox, no synchronous BPJS call in note signing or closure. QA: synthetic data only. Traceability existing C01–C26 and TR-04-06/TR-05/TR-06/TR-07; PRD/FR/EP exact cross-reference and formal EP evidence pending. Sprint dependencies: S04 consent, S05 assessment, S06 SOAP/sign, S07 procedure/summary, S13 referral/external results, S14 ETL, S15 SATUSEHAT, S16 BPJS (indicative baseline, no sprint changes). Evidence: signed revision, audit/recipient receipt, source references, exact delivery state, no duplicate charge, exception record; accreditation mapping candidate not official EP.

## 5. Synthetic acceptance inventory (NOT_RUN)
| ID | Package | Expected result | State |
|---|---|---|---|
| B2-01 | CL-05 | real screening link accepted; nursing-only action does not require fabricated screening | NOT_RUN |
| B2-02 | CL-05 | actual action time separate from assessment time | NOT_RUN |
| B2-03 | CL-05 | offered handover cannot show received until authorized receipt | NOT_RUN |
| B2-04 | CL-05 | wrong tenant or unauthorized receiver denied | NOT_RUN |
| B2-05 | CL-05 | provider ACK does not advance handover | NOT_RUN |
| B2-06 | CL-06 | history review alone leaves reconciliation incomplete | NOT_RUN |
| B2-07 | CL-06 | unresolved discrepancy remains visible | NOT_RUN |
| B2-08 | CL-06 | stale medication revision rejects reconciliation | NOT_RUN |
| B2-09 | CL-06 | repeated request same hash returns same review | NOT_RUN |
| B2-10 | CL-06 | unknown last dose not converted to stopped | NOT_RUN |
| B2-11 | CL-07 | skip reason mandatory | NOT_RUN |
| B2-12 | CL-07 | skip creates no performed event or charge | NOT_RUN |
| B2-13 | CL-07 | cancel concurrent with completion resolves by version conflict | NOT_RUN |
| B2-14 | CL-07 | completed activity cannot be skipped retroactively | NOT_RUN |
| B2-15 | CL-08 | matching procedure explanation reused | NOT_RUN |
| B2-16 | CL-08 | non-procedure refusal cannot use unrelated procedure explanation | NOT_RUN |
| B2-17 | CL-08 | decline persists even with incomplete explanation evidence | NOT_RUN |
| B2-18 | CL-08 | revoked consent fails applicable subsequent execution guard | NOT_RUN |
| B2-19 | CL-08 | guardian authority and scope checked | NOT_RUN |
| B2-20 | CL-08 | emergency policy exception distinct from consent | NOT_RUN |
| B2-21 | CL-08 | patient care consent not disclosure or SEP | NOT_RUN |
| B2-22 | CL-08 | prior explanation remains immutable after revision | NOT_RUN |
| B2-23 | CL-09 | feature disabled exposes no verification route | NOT_RUN |
| B2-24 | CL-09 | valid token shows only minimum metadata | NOT_RUN |
| B2-25 | CL-09 | expired or revoked token fails | NOT_RUN |
| B2-26 | CL-09 | certificate revocation invalidates token | NOT_RUN |
| B2-27 | CL-09 | token probing limited and not logged raw | NOT_RUN |
| B2-28 | CL-10 | pending followup cancels with reason | NOT_RUN |
| B2-29 | CL-10 | cancel not completion | NOT_RUN |
| B2-30 | CL-10 | stale cancel fails | NOT_RUN |
| B2-31 | CL-10 | completed followup cannot be cancelled via pending command | NOT_RUN |
| B2-32 | cross | non-JKN no BPJS delivery | NOT_RUN |
| B2-33 | cross | FKTP only approved PCare variant; no SEP by default | NOT_RUN |
| B2-34 | cross | FKRTL pending SEP distinct from clinical care | NOT_RUN |
| B2-35 | cross | unverified mapping blocks send only | NOT_RUN |
| B2-36 | cross | signed note patch rejected | NOT_RUN |
| B2-37 | cross | addendum produces exact new applicable revision | NOT_RUN |
| B2-38 | cross | old ACK does not acknowledge new revision | NOT_RUN |
| B2-39 | cross | ambiguous delivery reconciled before retry | NOT_RUN |
| B2-40 | cross | clinical closure independent of invoice and provider ACK | NOT_RUN |
| B2-41 | cross | claim coding cannot rewrite clinical diagnosis | NOT_RUN |
| B2-42 | cross | referral accepted distinct from transmission ACK | NOT_RUN |
| B2-43 | cross | external result identity mismatch quarantined | NOT_RUN |
| B2-44 | cross | late result requires new review, not overwrite | NOT_RUN |
| B2-45 | cross | no internal lab workflow introduced | NOT_RUN |
| B2-46 | cross | minimum disclosure across provider targets | NOT_RUN |

## 6. Exit gates and next
All six packages remain OPEN pending clinical/RM/privacy/BE/FE/QA owner approval, exact request/response schemas and migration, provider/FHIR profile and EP verification, physical mappings, contract tests and UAT. No final new operationIds, OpenAPI, Postman, DDL, runtime, mock API, main changes, merge or technical freeze. CC-03/04/05/07 remain open. Next C5-B3 CL-11–17 pharmacy/inventory/finance, then B4 CL-18–20 quality/privacy, C5-C exact provider and BX/JKN, C5-D freeze readiness.
