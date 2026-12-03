# Wave C3-02 — Clinical contract reconciliation

Design review only, 35 gap (G) + 10 refinement (R) recommendations, original classifications retained. Internal candidate DTOs, not provider wire contracts. No OpenAPI path/schema changes, code, credentials, PHI, official approval or executed acceptance. Preserve 32 baseline operations and 46 baseline schemas.

## Contract invariants

Shared clinical source for non-JKN, FKTP and FKRTL; signed exact revision; clinical actor, tenant and permission server-derived; approved terminology and schema versions. Wajib lokal ≠ wajib provider. Unknown/not assessed/not applicable distinct from negative. No clinical data invented for PCare, VClaim, E-Klaim or SATUSEHAT. Existing operationId retained where verified in source; new command without confirmed operationId stays candidate. All paths below are proposed internal DTOs, NOT provider wire paths. Existing strict schemas only changed through reviewed versioned compatibility; no free-form extra fields. Signed record immutable; addendum or explicit correction command, no destructive mutation. Clinical encounter, authorization, reimbursement, stock and delivery separate state authorities.

## Field-level recommendations

### C01.05 — Tingkat kesadaran

Original G | PROPOSED / OWNER REVIEW

UI consciousness_level; enum; K | DB G clinical.assessment_domain structured physical answer consciousness_level; typed schema/version not free JSON | API [G] saveNursingAssessment /domains[] physical typed consciousness answer absent in text; explicit schema version and unknown | Guard sumber: Wajib bila ada perubahan kesadaran atau kecurigaan risiko.

DTO / ownership / validation: /domains[]/answers/consciousness: {code,system,releaseId} or explicit unassessable; required when altered/risk suspected; schema version pinned.

Acceptance (NOT RUN): Altered consciousness creates clinical escalation worklist; unknown never normal.

### C01.06 — Status fungsional

Original G | PROPOSED / OWNER REVIEW

UI functional_status; enum; K | DB G clinical.assessment_domain structured physical answer functional_status; actual functional limitation | API [G] saveNursingAssessment /domains[] physical functional answer missing exact typed schema; capture actual limitations | Guard sumber: Aktivitas dan bantuan; wajib untuk keterbatasan.

DTO / ownership / validation: /domains[]/answers/functionalStatus: approved coded limitation and assistanceNeeded; conditional; not inferred from age.

Acceptance (NOT RUN): Limitation with missing assistance assessment prompts completion.

### C01.07 — Status psikologis

Original G | PROPOSED / OWNER REVIEW

UI psychological_screen; enum; W | DB G clinical.assessment_domain structured psychosocial_spiritual answer psychological_screen; separate review_status and clinical finding | API [G] saveNursingAssessment /domains[] psychosocial_spiritual reviewStatus is not finding; separate structured answer | Guard sumber: assessed/no_concern/concern/unassessable; catatan concern.

DTO / ownership / validation: /domains[]/answers/psychologicalScreen: NO_CONCERN/CONCERN/UNASSESSABLE/NOT_ASSESSED; restricted concern note; independent reviewStatus.

Acceptance (NOT RUN): CONCERN requires actual follow-up; unassessed not negative.

### C01.08 — Status sosial

Original G | PROPOSED / OWNER REVIEW

UI social_screen; enum; W | DB G clinical.assessment_domain structured psychosocial_spiritual answer social_screen; none/unknown distinct | API [G] saveNursingAssessment /domains[] social finding schema missing; distinguish unknown from no concern | Guard sumber: assessed/no_concern/concern/unassessable.

DTO / ownership / validation: /domains[]/answers/socialScreen: same explicit finding taxonomy, separately assessed; restricted note.

Acceptance (NOT RUN): Unknown social screen cannot count as no concern.

### C01.09 — Kebutuhan spiritual

Original G | PROPOSED / OWNER REVIEW

UI spiritual_needs; text; K | DB G clinical.assessment_domain structured psychosocial_spiritual answer spiritual_needs; minimum necessary, optional disclosure | API [G] saveNursingAssessment /domains[] narrative only conditional; spiritual typed item and disclosure control pending | Guard sumber: Catat kebutuhan bila diungkapkan; hindari mewajibkan agama.

DTO / ownership / validation: /domains[]/answers/spiritualNeeds: optional restricted text or explicit not disclosed; no religion requirement.

Acceptance (NOT RUN): Declining disclosure does not block assessment or trigger external transmission.

### C01.13 — Risiko dari asesmen

Original G | PROPOSED / OWNER REVIEW

UI identified_risks; code[]; K | DB G clinical.assessment_risk_link to screening_followup/escalation/CDS or actual coded risk; no copied risk list | API [G] saveNursingAssessment /links[] generic; risk typed relation/positive trigger missing; assign followup | Guard sumber: Wajib untuk hasil risiko positif; keluarkan worklist tindak lanjut.

DTO / ownership / validation: /riskLinks[] {riskConceptId,sourceAnswerRef,followupRef?}; positive risk requires clinical follow-up or documented exception; reference only.

Acceptance (NOT RUN): Duplicate risk link cannot create duplicate worklist; invalid source denied.

### C01.14 — Tindakan/eskalasi perawat

Original R | PROPOSED / OWNER REVIEW

UI nursing_action; text; K | DB C clinical.screening_followup.action_description / clinical.handover or clinical.escalation when indicated; exact source link | API [R] holistikCreateScreeningFollowup /actionDescription; nursing action vs actual escalation/handover owner, exact link pending | Guard sumber: Wajib bila ada kondisi tidak stabil/risiko.

DTO / ownership / validation: Reuse holistikCreateScreeningFollowup /actionDescription with candidate sourceAssessmentRevisionId and actual action/handover reference; distinguish intended and performed.

Acceptance (NOT RUN): Documented plan alone does not mark escalation performed.

### C04.12 — Obat terakhir digunakan

Original G | PROPOSED / OWNER REVIEW

UI last_taken_at; datetime; O | DB G clinical.medication_history.last_taken_at and precision; not ended_at | API [G] holistikRecordMedicationHistory /lastTakenAt absent; cannot substitute endedAt | Guard sumber: Bila relevan.

DTO / ownership / validation: Candidate /lastTakenAt date-time with /lastTakenPrecision and explicit unknown; not endedAt; validate plausible chronology with historical precision.

Acceptance (NOT RUN): Missing last dose not imputed from cessation.

### C04.13 — Kesesuaian rekonsiliasi obat

Original G | PROPOSED / OWNER REVIEW

UI medication_reconciled; enum; A | DB G clinical.medication_reconciliation_review.status + versioned item refs; episode review not allergy_review | API [G] separate medication reconciliation review/status/version command not explicit; not allergy review | Guard sumber: Server mencatat status review per episode.

DTO / ownership / validation: Separate versioned medication reconciliation review command, no confirmed operationId; references exact history items, discrepancies, decision and author; status read-only.

Acceptance (NOT RUN): New relevant history revision marks review stale; allergy review cannot satisfy it.

### C05.09 — Kehamilan/laktasi

Original G | PROPOSED / OWNER REVIEW

UI pregnancy_lactation_status; enum; K | DB G clinical.history_entry typed pregnancy/lactation status and applicability (separate facts, not single combined enum); clinical context only | API [G] holistikCreateHistoryEntry typed pregnancy/lactation separate statuses not explicit; contextual applicability, no inference from sex | Guard sumber: Hanya pada konteks klinis yang relevan, tidak ditentukan dari jenis kelamin saja.

DTO / ownership / validation: Candidate /pregnancyStatus and /lactationStatus as separate coded answers with applicability and effective time; unknown/not assessed distinct; restricted purpose.

Acceptance (NOT RUN): No inference by sex; nonapplicable does not block unrelated treatment.

### C06.05 — Faktor memperberat

Original G | PROPOSED / OWNER REVIEW

UI aggravating_factors; text; O | DB G clinical.note_revision.aggravating_factors_text; split legacy aggravating_relieving_factors into two separate fields | API [G] createClinicalNote /aggravatingRelievingFactors combined; separate aggravating field not explicit | Guard sumber: Jangan mengisi otomatis jika tidak dikaji.

DTO / ownership / validation: Candidate /aggravatingFactorsText optional; preserve legacy combined field until versioned migration, never parse automatically.

Acceptance (NOT RUN): Legacy combined narrative remains readable without invented split.

### C06.06 — Faktor mengurangi

Original G | PROPOSED / OWNER REVIEW

UI relieving_factors; text; O | DB G clinical.note_revision.relieving_factors_text; same legacy migration | API [G] createClinicalNote /aggravatingRelievingFactors combined; separate relieving field not explicit | Guard sumber: Jika pasien melaporkan.

DTO / ownership / validation: Candidate /relievingFactorsText optional, independent from aggravating factors; no dual writable authority.

Acceptance (NOT RUN): Conflicting legacy and split payload rejected or version-gated.

### C06.07 — Red flags

Original G | PROPOSED / OWNER REVIEW

UI red_flag_findings; code[]; K | DB G clinical.note_red_flag row per approved code/version + note_revision.red_flag_status; link escalation, no free array authority | API [G] createClinicalNote /redFlagStatus only; typed red flag list/link to actual escalation missing | Guard sumber: Wajib ditindaklanjuti bila positif.

DTO / ownership / validation: Candidate /redFlags[] {conceptId,releaseId,followupRef?} plus assessed status; positive requires actual escalation or documented decision.

Acceptance (NOT RUN): Positive finding without required follow-up blocks signing per approved safety policy.

### C06.10 — Sumber anamnesis

Original G | PROPOSED / OWNER REVIEW

UI anamnesis_source; enum/ref; W | DB G clinical.note_revision.anamnesis_source_type + source_person_ref conditional; no unnecessary person identity | API [G] createClinicalNote /anamnesisSourceType and source person ref absent; purpose/minimal identity | Guard sumber: patient/guardian/other, nama bila bukan pasien.

DTO / ownership / validation: Candidate /anamnesisSource {type,authorizedPersonRef?}; patient/guardian/other, minimal justified identity; derive scope.

Acceptance (NOT RUN): Cross-patient person ref denied; no full identity in logs.

### C06.11 — Keterbatasan anamnesis

Original G | PROPOSED / OWNER REVIEW

UI history_limitation; text; K | DB G clinical.note_revision.history_limitation_text; conditional | API [G] createClinicalNote historyLimitation field absent; conditional actual reason | Guard sumber: Wajib bila komunikasi/kapasitas pasien menghambat.

DTO / ownership / validation: Candidate /historyLimitationText required when communication/capacity barrier documented; distinguish no limitation and not assessed.

Acceptance (NOT RUN): Missing reason in applicable case returns validation error.

### C08.07 — Catatan diagnosis

Original G | PROPOSED / OWNER REVIEW

UI diagnosis_note; text; O | DB G clinical.diagnosis_revision.diagnosis_note_text; distinct correction reason, no changing display | API [G] recordDiagnosis diagnosisNoteText not explicit; cannot reuse change reason or standard display | Guard sumber: Catatan klinisi tidak mengubah code/display standar.

DTO / ownership / validation: Candidate /diagnosisNoteText optional in diagnosis revision; code/display remain terminology-owned; correction reason separate.

Acceptance (NOT RUN): Narrative cannot overwrite standard diagnosis code or display.

### C10.08 — Hasil tindakan

Original G | PROPOSED / OWNER REVIEW

UI intervention_result; text; K | DB G clinical.care_activity_event.result_text; if actual procedure use procedure_event.result_text exact ref, do not duplicate clinical act | API [G] care activity result/actual performed command not explicit; link actual procedure result, no duplicate clinical act | Guard sumber: Wajib jika performed.

DTO / ownership / validation: Candidate performed activity command records /resultText or exact /procedureEventRef; reuse procedure owner; no duplicated billing/stock effect.

Acceptance (NOT RUN): Replay yields one actual clinical event and one applicable posting intent.

### C10.09 — Alasan tidak dilakukan

Original G | PROPOSED / OWNER REVIEW

UI not_performed_reason; text; K | DB G clinical.care_activity_event.reason for skipped/cancelled; no fake performed | API [G] skipped/cancelled reason and transition command absent; preserve actual state and reason | Guard sumber: Wajib jika skipped/cancelled.

DTO / ownership / validation: Candidate skip/cancel transition with /reason, expectedVersion and actual effective time; no destructive delete.

Acceptance (NOT RUN): Skipped activity cannot generate performed procedure or charge evidence.

### C11.10 — Referensi consent

Original R | PROPOSED / OWNER REVIEW

UI consent_id; uuid; K | DB C clinical.consent_record.id via procedure_order_id and exact version/scope; no duplicate consent | API [R] holistikListProcedures consent reference projection; exact scope/order revision; consent recorded separately | Guard sumber: Wajib sebelum performed untuk tindakan yang disyaratkan.

DTO / ownership / validation: Read /consentReference {consentId,revision,scope} from exact order context; consent command separate; validate at performance time.

Acceptance (NOT RUN): Revoked or wrong-scope consent blocks applicable procedure, not unrelated care.

### C12.12 — Status stok posting

Original R | PROPOSED / OWNER REVIEW

UI inventory_post_status; enum; A | DB D inventory posting status from source event/line reconciliation, not clinical state | API [R] holistikListProcedures stock posting projection; independent actual vs financial/inventory effect | Guard sumber: Derived outbox/ledger, bukan tombol bebas.

DTO / ownership / validation: Read /inventoryPosting {status,sourceEventId,asOfAt} derived from posting ledger; no client status write.

Acceptance (NOT RUN): Stock posting failure does not rewrite performed clinical fact.

### C14.06 — Penjelasan risiko penolakan

Original G | PROPOSED / OWNER REVIEW

UI consequence_explained; text; W | DB G clinical.consent_action_explanation.consequence_text; refusal-specific evidence not overwriting original explanation | API [G] refusal-specific consequenceText not in createConsentActionProposed; separate immutable explanation evidence | Guard sumber: Ringkasan yang dipahami pasien.

DTO / ownership / validation: Candidate refusal explanation /consequenceText, immutable evidence bound to consent action revision; no overwrite prior information.

Acceptance (NOT RUN): Refusal without required explanation held for SOP review; no implied consent.

### C14.07 — Alternatif yang ditawarkan

Original G | PROPOSED / OWNER REVIEW

UI alternative_plan; text; W | DB G clinical.consent_action_explanation.alternative_plan_text | API [G] refusal-specific alternativePlanText missing; do not overwrite initial explanation | Guard sumber: Tindakan alternatif, observasi/rujukan.

DTO / ownership / validation: Candidate /alternativePlanText mandatory per refusal workflow, separate offered alternative from accepted/performed service.

Acceptance (NOT RUN): Proposed alternative does not create completed procedure.

### C14.08 — Konfirmasi pemahaman

Original G | PROPOSED / OWNER REVIEW

UI teach_back_result; enum/text; K | DB G clinical.consent_action_explanation.understanding_status/note | API [G] refusal-specific understandingStatus/note missing; record actual comprehension | Guard sumber: Wajib sesuai SOP.

DTO / ownership / validation: Candidate /understandingStatus and conditional /understandingNote from actual communication; no coercive default.

Acceptance (NOT RUN): Unassessable/refused remains explicit; no auto understood.

### C14.09 — Petugas pemberi penjelasan

Original G | PROPOSED / OWNER REVIEW

UI explainer_id; uuid; A | DB G clinical.consent_action_explanation.explainer_practitioner_id from session | API [G] refusal-specific explainer actor linkage absent; derive from authorized session | Guard sumber: Derived server.

DTO / ownership / validation: Candidate response /explainerPractitionerId derived from authenticated authorized assignment, not client assertion; exact explanation event.

Acceptance (NOT RUN): Spoofed actor rejected; historical actor remains pinned.

### C15.07 — Waktu tindakan

Original G | PROPOSED / OWNER REVIEW

UI action_at; datetime; K | DB G clinical.escalation_action.effective_at; assessed_at not action timestamp | API [G] action effectiveAt absent; assessedAt/handoverAt cannot substitute stabilization time | Guard sumber: Jika tindakan dilakukan.

DTO / ownership / validation: Candidate /effectiveAt for each actual escalation action, separately from assessedAt and handoverAt; timezone-aware.

Acceptance (NOT RUN): No fabricated stabilization time if only assessment occurred.

### C15.12 — Ringkasan handover

Original R | PROPOSED / OWNER REVIEW

UI handover_summary; text; K | DB C clinical.handover.message_private_ref; reuse shared handover | API [R] holistikUpdateEscalation /handoverAt,/handoverRecipient,/evidenceRefs[]; private handover summary contract gap | Guard sumber: Jika transfer/rujuk.

DTO / ownership / validation: Reuse shared handover with candidate /handoverRef and restricted /summaryRef exact revision; recipient and receipt separate.

Acceptance (NOT RUN): Transfer request or transport ACK does not imply accepted handover.

### C16.02 — Ringkasan informasi

Original G | PROPOSED / OWNER REVIEW

UI education_content; text; W | DB G clinical.education_event.content_snapshot_ref/text; material version not proof content delivered | API [G] contentSnapshotRef/text absent; material version not proof delivered content | Guard sumber: Isi personal dan dapat dipahami.

DTO / ownership / validation: Candidate /contentSnapshotRef or protected delivered text; pin material version if used; event records actual delivered content.

Acceptance (NOT RUN): Selecting a template alone is not education evidence.

### C16.08 — Metode uji pemahaman

Original G | PROPOSED / OWNER REVIEW

UI comprehension_method; enum; K | DB G clinical.education_event.comprehension_method_code | API [G] comprehensionMethodCode missing; actual teach-back vs other method | Guard sumber: teach_back/feedback/other sesuai SOP.

DTO / ownership / validation: Candidate /comprehensionMethodCode from approved terminology, conditional on actual test; record result independently.

Acceptance (NOT RUN): No teach-back assertion without actual assessment.

### C16.10 — Penjelasan ulang

Original G | PROPOSED / OWNER REVIEW

UI reeducation_note; text; K | DB G clinical.education_event.reeducation_note or separate repeated education event | API [G] reeducationNote/repeated-event relation missing; no pretend comprehension | Guard sumber: Wajib jika perlu klarifikasi.

DTO / ownership / validation: Candidate /reeducationNote or linked repeat education event; retain history and prior comprehension.

Acceptance (NOT RUN): Repeated explanation does not replace initial evidence.

### C17.05 — Target terukur

Original R | PROPOSED / OWNER REVIEW

UI target_measure; text; K | DB C clinical.care_goal target_concept_id/value/unit/date; G narrative target when not measurable | API [R] createCarePlan /goals[] targetConceptId,targetValue,targetUnitUcum,targetDate; counseling link; narrative target gap | Guard sumber: Jika relevan dan klinis dapat diukur.

DTO / ownership / validation: Reuse goals targetConceptId/value/targetUnitUcum/targetDate; candidate narrative target only where appropriate, distinct from measured result.

Acceptance (NOT RUN): Nonmeasurable target not fabricated numeric; UCUM checked where measurable.

### C17.06 — Penerima konseling

Original G | PROPOSED / OWNER REVIEW

UI recipient_id; uuid; W | DB G clinical.counseling.recipient_type/guardian_id or authorized typed recipient | API [G] holistikRecordCounseling recipientType/guardianId absent; verify authorized recipient | Guard sumber: Pasien/wali.

DTO / ownership / validation: Candidate /recipient {type,guardianId?} with verified patient/guardian scope, actual recipient recorded.

Acceptance (NOT RUN): Family contact alone not authorized guardian.

### C17.08 — Media materi

Original G | PROPOSED / OWNER REVIEW

UI education_material_id; uuid; O | DB G clinical.counseling.material_version_id → quality.policy_version | API [G] materialVersionId absent for counseling; pin approved content if used | Guard sumber: Versi materi.

DTO / ownership / validation: Candidate /materialVersionId optional, approved/effective content version if used; record delivery independently.

Acceptance (NOT RUN): Expired material triggers policy review, not false delivery.

### C20.02 — Encounter acuan

Original R | PROPOSED / OWNER REVIEW

UI encounter_id; uuid; A | DB C clinical.medical_certificate.encounter_id | API [R] holistikCreateMedicalCertificate encounter path context candidate; explicit scope same patient | Guard sumber: Server link.

DTO / ownership / validation: Read encounterId from server-selected encounter context, confirm patient/org; create certificate scoped to actual encounter.

Acceptance (NOT RUN): Cross-patient or cross-org certificate denied.

### C20.11 — QR/verifikasi

Original G | PROPOSED / OWNER REVIEW

UI verification_token; string; A | DB G clinical.certificate_verification token_hash/expiry/revocation; no raw token stored, minimal public metadata | API [G] QR/token verification endpoint/expiry/revocation absent; no raw token or public clinical data | Guard sumber: Jika diaktifkan; tidak mengungkap PHI.

DTO / ownership / validation: Optional verification capability: candidate separate token issuance/revocation/lookup contracts, high-entropy token hash, expiry, minimal public response; no PHI.

Acceptance (NOT RUN): Expired/revoked token fails safely; no diagnosis or NIK in public result.

### C21.08 — Instruksi tanda bahaya

Original R | PROPOSED / OWNER REVIEW

UI warning_signs; text; W | DB C clinical.clinical_summary.narrative_snapshot warning signs; G typed field if contract requires | API [R] holistikCreateClinicalSummary /narrativeSnapshot; typed warningSigns field absent, explicit content review | Guard sumber: Instructions yang relevan.

DTO / ownership / validation: Reuse narrativeSnapshot, candidate typed /warningSigns only with approved schema; signed snapshot captures actual instructions.

Acceptance (NOT RUN): Mandatory applicable instructions verified before summary sign; no generated clinical claims.

### C22.02 — Tujuan tindak lanjut

Original G | PROPOSED / OWNER REVIEW

UI followup_purpose; text; W | DB G clinical.followup_task.purpose_text separate instruction | API [G] purposeText separate from instructionText absent; exact semantics review | Guard sumber: Tujuan klinis jelas.

DTO / ownership / validation: Candidate /purposeText required for follow-up task creation; distinct from /instructionText.

Acceptance (NOT RUN): Missing clinical purpose rejected.

### C22.04 — Pemicu kontrol

Original G | PROPOSED / OWNER REVIEW

UI symptom_trigger; text; K | DB G clinical.followup_task.symptom_trigger_text; approved instructions not diagnosis | API [G] symptomTriggerText absent; triggerType not equivalent to clinical red flags | Guard sumber: Wajib bila symptom-triggered.

DTO / ownership / validation: Candidate /symptomTriggerText conditional on symptom-driven plan, not automatic diagnosis or red flag event.

Acceptance (NOT RUN): Time-based control does not require symptom trigger.

### C22.05 — Unit klinik

Original G | PROPOSED / OWNER REVIEW

UI care_unit_id; uuid; K | DB G clinical.followup_task.target_unit_id → master.service_unit | API [G] targetUnitId absent; scoped active unit/owner | Guard sumber: Untuk kontrol internal.

DTO / ownership / validation: Candidate /targetUnitId conditional for internal follow-up; active service unit in same org, owner scoped.

Acceptance (NOT RUN): Inactive or wrong-org unit rejected.

### C22.08 — Penerima instruksi

Original G | PROPOSED / OWNER REVIEW

UI instruction_recipient_id; uuid; W | DB G clinical.followup_task.recipient_type/guardian_id or typed authorized contact | API [G] recipientType/guardianId absent; actual authorized recipient evidence | Guard sumber: Pasien/wali yang sah.

DTO / ownership / validation: Candidate /recipient {type,guardianId?} actual authorized instruction recipient; verify scope.

Acceptance (NOT RUN): Unverified recipient blocked from restricted disclosure.

### C22.10 — Alasan pembatalan

Original G | PROPOSED / OWNER REVIEW

UI cancel_reason; text; K | DB G clinical.followup_task_event.reason on cancelled; append-only | API [G] cancel followup command/reason not explicit; no destructive delete or fake complete | Guard sumber: Wajib bila cancel.

DTO / ownership / validation: Candidate cancel command with /reason, expectedVersion, idempotency; append-only followup event; no delete.

Acceptance (NOT RUN): Duplicate cancellation stable; completed task not silently cancelled.

### C23.06 — Context tanda tangan

Original R | PROPOSED / OWNER REVIEW

UI signature_context; json; K | DB C clinical.clinical_signature.signature_method/evidence/provider_transaction_ref; allowlisted context not raw secrets | API [R] signClinicalNote confirmation; signatureMethod/provider intent profile derived; no raw provider ACK/secret | Guard sumber: Jika sistem memakai second-factor/legal evidence.

DTO / ownership / validation: Read /signatureContext allowlisted method/evidenceRef/providerTransactionRef; actor and exact revision server-derived; no secret/token fields.

Acceptance (NOT RUN): Stale signature or wrong revision rejected; provider ACK not signature.

### C24.03 — Jenis koreksi

Original G | PROPOSED / OWNER REVIEW

UI amendment_type; enum; W | DB G clinical.note_addendum.amendment_type approved enum | API [G] amendmentType absent; approved correction taxonomy | Guard sumber: supplement/correction/clarification.

DTO / ownership / validation: Candidate /amendmentType SUPPLEMENT/CORRECTION/CLARIFICATION with approved policy; signed original retained.

Acceptance (NOT RUN): Correction creates new signed revision/addendum; original unchanged.

### C24.06 — Referensi elemen dikoreksi

Original G | PROPOSED / OWNER REVIEW

UI affected_section; enum; K | DB G clinical.note_addendum.affected_section typed path/section; reference source version | API [G] affectedSection typed pointer absent; exact source reference gap | Guard sumber: Jika perlu S/O/A/P atau diagnosis.

DTO / ownership / validation: Candidate /affectedSection typed approved section/path plus exact sourceRevision; no arbitrary JSON patch.

Acceptance (NOT RUN): Invalid pointer denied; cannot silently edit signed diagnosis.

### C26.14 — Status invoice

Original R | PROPOSED / OWNER REVIEW

UI invoice_status; enum; A | DB D billing invoice state from billing domain, not clinical gate | API [R] invoice status from billing read projection, not closure blocker by default | Guard sumber: Read-only separate, never clinical block by default.

DTO / ownership / validation: Read /invoiceStatus or billing reference with asOfAt from billing owner, not writable clinical state.

Acceptance (NOT RUN): Invoice pending does not itself prevent clinically appropriate closure.

### C26.15 — Status FHIR outbox

Original R | PROPOSED / OWNER REVIEW

UI integration_status; enum; A | DB D integration consumer_delivery/item actual statuses, not clinical gate | API [R] integration status from CE-247/derived consumer state; pending/ambiguous independent from Encounter finished | Guard sumber: Read-only separate, may be pending.

DTO / ownership / validation: Read /integrationStatus per target and exact revision derived CE-247; pending/ambiguous distinct from ACK; no client override.

Acceptance (NOT RUN): Stale ACK cannot satisfy latest revision; local clinical closure remains independent.

## Cross-domain and sprint alignment

C01–C07: S05–S06 assessment/history/SOAP, local safety and exact revision; C08 diagnosis and C10–C15 intervention, consent and escalation in S04–S07; C16–C17 and C20–C24 education, follow-up, certificate, signing/addendum S06–S07; C26 closure S07 and independent billing S08/delivery S15–S16. C18 referral and C19 returned result S13; no G/R in this increment does NOT imply approved contract. Review remaining explicit/derived C fields against Doc41. PCare clinical encounter payload mapped from actual eligible FKTP visit; VClaim SEP is authorization not clinical diagnosis authority; E-Klaim applicable coded facts and signed clinical evidence, no fake claim eligibility. FHIR conceptual Observation/Condition/Procedure/CarePlan/Consent/Encounter only when profile, actor, version and applicability verified; no automatic disclosure of spiritual/social/pregnancy/refusal notes or certificate. C18 referral requires separately verified partner response, not transport ACK. ETL Doc39 clinical assessment/note/diagnosis/procedure/closure and JKN extensions must retain independent grains, exact source revision, evidence timestamps and outbox delivery_item sole authority. No physical ETL binding or EP official evidence approval claimed.

## Acceptance and next steps

All synthetic acceptance NOT RUN. Cumulative 70/123 G and 26/58 R reviewed; remaining 53 G and 32 R. Continue D pharmacy/inventory (17 G/12 R), E finance (9 G/9 R), F enterprise (27 G/11 R). Owner review, exact official provider/profile contracts, physical ETL linkage and technical freeze remain OPEN.