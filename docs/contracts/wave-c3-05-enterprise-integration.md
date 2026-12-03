# Wave C3-05 — Enterprise and integration contract reconciliation

Design review only: 16 forms, 196 source fields, 27 G + 11 R recommendations; original classifications retained. No provider wire contracts, OpenAPI edits, code, secrets, PHI or executed tests.

## Contract invariants

One enterprise control center over shared owners, not duplicate transactional stores. Quality, incident, CAPA, risk, audit, feedback, asset, HR, disclosure, report, mapping and delivery separate states. Local mandatory field is not provider mandatory; source exact revision, applicability, org/role/purpose server-derived. Evidence, approval, actual event and transport ACK distinct. Anonymous survey never linkable, minimum necessary disclosure and protected evidence. Metric rules approved/versioned, incomplete UNKNOWN vs N/A; no arbitrary SQL or manual result overwrite. Integration CE-239 transactional outbox with source/audit; CE-240 derived consumer state; CE-247 single sending authority, CE-248 dependency DAG, CE-249 frozen payload, CE-250 fenced attempt, CE-241/242 verified reference history, CE-251/252 reconciliation, CE-253 inbound dedupe. CE-243/244 connection/contract version scoped per tenant/provider/service/direction/environment, CE-245/246 routing/mapping; secret manager reference only, no raw secret or PHI. Existing Doc40 operation IDs and 32 baseline operations/46 schemas preserved; new candidate commands require owner review, no invented provider route. Normalize status names against approved canonical enum, not parallel state machine. Existing internal auth conflict cookie+CSRF vs JWT remains SA review; no silent auth change.

## Field-level recommendations

### F01.01 — Nama indikator

Original G | PROPOSED / OWNER REVIEW

UI nama_indikator; string(160); W | DB C quality.indicator_definition.name; stable code and version family | API [G] indicator definition name authoring DTO absent; stable identity/version separate | Guard sumber: Nama unik per ruang lingkup indikator dan versi.

DTO / ownership / validation: Candidate definition authoring /name nonblank max160, stable indicatorCode scoped org and programme; revision label separate, publish only after owner approval; existing result APIs not authoring authority.

Acceptance (NOT RUN): Duplicate stable code denied; published historical metric retains name snapshot.

### F01.02 — Definisi operasional

Original G | PROPOSED / OWNER REVIEW

UI definisi_operasional; text; W | DB C quality.indicator_version.purpose plus approved rule references; operational definition must specify grain/exclusions | API [G] operational definition authoring absent; approved rule manifest | Guard sumber: Populasi, kriteria inklusi/eksklusi, metode pencatatan dan unit.

DTO / ownership / validation: Candidate /operationalDefinition with population, inclusion/exclusion, grain, unit, source cutoff and missing-data treatment, approved rule refs pinned; not executable free text.

Acceptance (NOT RUN): Ambiguous population or missing grain blocks publication.

### F01.03 — Definisi numerator

Original G | PROPOSED / OWNER REVIEW

UI numerator; rule_ref/text; W | DB C quality.indicator_version.numerator_rule_ref; allowlisted version, no free SQL | API [G] numeratorRuleRef authoring missing; no arbitrary SQL | Guard sumber: Rumus/definisi kasus pembilang, bukan angka hitung manual.

DTO / ownership / validation: Candidate /numeratorRuleRef typed approved rule version, dataset-compatible; execute allowlisted rule only, no arbitrary SQL, no manual numerator override.

Acceptance (NOT RUN): Unknown/unapproved rule denied; duplicate actual events counted once.

### F01.04 — Definisi denominator

Original G | PROPOSED / OWNER REVIEW

UI denominator; rule_ref/text; W | DB C quality.indicator_version.denominator_rule_ref; count metrics exception explicit | API [G] denominatorRuleRef authoring missing; count-only/exclusions explicit | Guard sumber: Populasi pembagi; nol ditangani sebagai N/A bukan 0%.

DTO / ownership / validation: Candidate /denominatorRuleRef and metricKind RATIO/RATE/COUNT etc from approved taxonomy; count-only exception explicit; zero denominator N/A, incomplete evidence UNKNOWN.

Acceptance (NOT RUN): Zero denominator never rendered 0% or 100%; incomplete manifest not compliant.

### F01.06 — Sumber data

Original G | PROPOSED / OWNER REVIEW

UI sumber_data; dataset_ref[]; W | DB G quality.indicator_version.source_dataset_ref singular vs source array; approved dataset manifest/lineage, no arbitrary dataset | API [G] dataset manifest/source array absent; approved pinned source | Guard sumber: Register/Encounter/observasi dengan pemilik data.

DTO / ownership / validation: Candidate /datasetManifestRef with exact source dataset/version/grain/owner/access and completeness contract, multiple inputs approved as one manifest, no arbitrary joins or PHI export.

Acceptance (NOT RUN): Unapproved dataset or incompatible grain blocks run; no fanout.

### F01.07 — Target

Original G | PROPOSED / OWNER REVIEW

UI target; decimal + unit; W | DB C quality.indicator_version.target + unit/direction/multiplier; approved owner, not invented target | API [G] target/unit/direction authoring absent; no invented threshold | Guard sumber: Persen/rasio/waktu; threshold dan arah keberhasilan eksplisit.

DTO / ownership / validation: Candidate /target {value decimal,unitCode,direction,multiplier?,effectiveFrom}; only approved thresholds and version, not hardcoded BPJS or EP target.

Acceptance (NOT RUN): Missing target not invented; incompatible unit denied.

### F01.12 — Pemilik indikator

Original G | PROPOSED / OWNER REVIEW

UI indicator_owner_id; user_ref; W | DB C quality.indicator_definition.owner_assignment_id; active assignment not arbitrary user | API [G] definition ownerAssignmentId authoring absent; active assignment | Guard sumber: Penanggung jawab menandatangani hasil review.

DTO / ownership / validation: Candidate /ownerAssignmentId from active scoped role, versioned effective assignment; definition owner and actual review signer distinct, server audit.

Acceptance (NOT RUN): Expired or cross-tenant assignment denied; delegated review recorded.

### F02.08 — Pemberitahuan terkait

Original G | PROPOSED / OWNER REVIEW

UI pemberitahuan_terkait; text/ref; K | DB G quality.incident_event plus proposed notification record recipient/channel/time/outcome/evidence; urgent escalation not just log | API [G] notification recipient/channel/time/outcome/evidence missing; escalationRef not delivery proof | Guard sumber: Wajib jika incident severity memicu kewajiban eskalasi.

DTO / ownership / validation: Candidate notification event linked incident/revision, /recipientRef,/channelCode,/attemptedAt,/outcome,/evidenceRef; urgent escalation and actual delivery independent; restricted data minimization.

Acceptance (NOT RUN): Failed transmission not notification delivered; escalation remains actionable.

### F02.11 — Klasifikasi kerahasiaan

Original G | PROPOSED / OWNER REVIEW

UI confidentiality_level; enum; A | DB C quality.incident.confidentiality; backend policy, no arbitrary downgrade | API [G] confidentiality classification DTO not explicit; no arbitrary downgrade | Guard sumber: Ditentukan dari kategori insiden dan akses reviewer.

DTO / ownership / validation: Read /confidentialityLevel server-derived policy/version; any reclassification separately authorized with reason, audit and maker-checker when applicable; no downgrade via generic edit.

Acceptance (NOT RUN): Unauthorized user cannot lower classification or view restricted incident.

### F03.01 — Insiden terkait

Original R | PROPOSED / OWNER REVIEW

UI insiden_terkait; incident_ref; W | DB C quality.investigation.incident_id; reuse D18/F02 canonical | API [R] holistikCreateInvestigation scoped incident parent context | Guard sumber: Referensi F02, tidak membuat incident kedua.

DTO / ownership / validation: Reuse holistikCreateInvestigation scoped incidentId and source revision; D18/F02 single owner, no second incident; investigate under authorized reviewer assignment.

Acceptance (NOT RUN): Duplicate incident link rejected or idempotent; cross-org denied.

### F04.02 — Penyebab

Original G | PROPOSED / OWNER REVIEW

UI penyebab; text; W | DB G quality.risk_assessment.rationale / contributing factors; separate cause structure proposed, not confirmed column | API [G] holistikAssessRisk /rationale combines cause; typed cause missing | Guard sumber: Faktor risiko dapat ditautkan ke insiden/temuan.

DTO / ownership / validation: Candidate /contributingFactors[] {categoryCode,description,evidenceRefs[]} tied risk assessment revision; verified incident/finding references where applicable, rationale retained independently.

Acceptance (NOT RUN): No causal certainty inferred from incident link; unsupported cross-tenant evidence denied.

### F04.03 — Dampak

Original G | PROPOSED / OWNER REVIEW

UI dampak; text; W | DB G quality.risk_assessment.rationale / impact_code; proposed narrative impact separate from score | API [G] impact narrative distinct /impactCode missing | Guard sumber: Dampak klinis/operasional/kepatuhan yang masuk akal.

DTO / ownership / validation: Candidate /impactDescription and existing /impactCode separate narrative and score; approved matrix version and risk domain, no auto score from text.

Acceptance (NOT RUN): Changing narrative cannot silently change approved residual score.

### F05.07 — Temuan

Original G | PROPOSED / OWNER REVIEW

UI temuan; text; K | DB G quality.ppi_observation.evidence_ref + shared action link; explicit audit-level finding if required | API [G] audit-level finding DTO absent; evidenceRef and shared action | Guard sumber: Wajib bila tidak patuh atau ada risiko serius.

DTO / ownership / validation: Candidate /findingRef or typed finding command linked observation/opportunity and checklist revision; evidenceRef and CAPA owner shared; actual noncompliance distinct not observed.

Acceptance (NOT RUN): Noncompliant observation requires finding/follow-up per SOP; missing observation not compliant.

### F06.01 — Area/layanan

Original R | PROPOSED / OWNER REVIEW

UI area_layanan; unit_ref; W | DB C quality.ppi_risk_link.setting_code + quality.risk.unit_id; approved setting mapping | API [R] holistikCreatePPIProgram /surveillanceScope,/riskLinks[]; setting/unit binding review | Guard sumber: Unit aktif pada organisasi yang sama.

DTO / ownership / validation: Reuse surveillanceScope and riskLinks; candidate typed /settingCode,/unitId from approved scope and active org unit; no duplicate risk master.

Acceptance (NOT RUN): Wrong-org inactive unit denied; setting does not imply infection diagnosis.

### F06.03 — Faktor risiko

Original G | PROPOSED / OWNER REVIEW

UI faktor_risiko; text; W | DB G quality.risk_assessment.rationale / contributing factors; reuse F04 structured cause gap | API [G] structured risk factors absent; reuse F04 gap | Guard sumber: Prosedur/peralatan/pola kontak yang memicu risiko.

DTO / ownership / validation: Reuse F04 structured contributingFactors with PPI risk link; no second factor owner or arbitrary diagnosis.

Acceptance (NOT RUN): Same risk reused in PPI programme without duplicated risk record.

### F06.08 — Hasil monitoring

Original R | PROPOSED / OWNER REVIEW

UI hasil_monitoring; text; K | DB C quality.indicator_run/source evidence via surveillance_indicator_version_id; actual monitoring not auto diagnosis | API [R] /indicatorVersionRefs[] + holistikGetIndicatorRun; actual result link | Guard sumber: Wajib jika terjadi deviasi/risiko tinggi.

DTO / ownership / validation: Read /indicatorRunRef and exact source evidence/cutoff, approved indicatorVersionRef; deviation triggers follow-up, not clinical diagnosis.

Acceptance (NOT RUN): Late observation triggers revision; no fake successful run when incomplete.

### F07.08 — Penyelesaian

Original G | PROPOSED / OWNER REVIEW

UI penyelesaian; text; K | DB C feedback.response.response_text + case.resolution_code; resolution not same as communication delivered | API [G] response text/resolution command DTO not verified | Guard sumber: Wajib saat resolved/closed; bukti persetujuan penyelesaian.

DTO / ownership / validation: Candidate resolve command /resolutionCode,/resolutionText,/evidenceRef with expectedVersion; communication delivery separate; restrict identifying content.

Acceptance (NOT RUN): Resolution requires approved evidence; drafted response not delivered or accepted.

### F07.09 — Waktu respons

Original G | PROPOSED / OWNER REVIEW

UI waktu_respons; datetime; A | DB C feedback.response.communicated_at; sent/confirmed/failed status | API [G] communicatedAt and delivered/failed outcome not verified | Guard sumber: Diisi saat balasan pertama tercatat.

DTO / ownership / validation: Read /firstCommunicatedAt from first verified actual communication event; attemptedAt and outcome separate; never editable timestamp projection.

Acceptance (NOT RUN): Failed attempt does not satisfy response SLA unless approved metric explicitly measures attempt.

### F07.12 — Kanal balasan

Original G | PROPOSED / OWNER REVIEW

UI response_channel; enum; K | DB C feedback.response.channel_code; authorized channel and privacy | API [G] response channelCode contract not verified; privacy gate | Guard sumber: Wajib saat keluhan diberikan respons.

DTO / ownership / validation: Candidate response command /channelCode approved channel, verified recipient/purpose and minimum necessary content; no raw private address in logs.

Acceptance (NOT RUN): Unauthorized channel blocked; no automatic PHI broadcast.

### F08.02 — Jenis layanan

Original G | PROPOSED / OWNER REVIEW

UI jenis_layanan; service_code; W | DB G feedback.survey_submission.unit_id; service_code not explicit, approved survey service scope/typed nonidentifying classification | API [G] /unitId exists, service classification missing | Guard sumber: Harus layanan klinik yang aktif saat periode survei.

DTO / ownership / validation: Candidate /serviceClassificationCode from approved survey scope/version; unitId remains distinct, coarse category subject anonymity risk checks; effective at survey period.

Acceptance (NOT RUN): Invalid category rejected; rare category suppressed or generalized.

### F08.05 — Tipe responden

Original G | PROPOSED / OWNER REVIEW

UI tipe_responden; enum; W | DB G respondent_type not modeled; optional approved nonidentifying category, assess re-identification risk | API [G] respondentType absent; reidentification assessment | Guard sumber: patient/guardian/other; kasus minor memakai wali sah.

DTO / ownership / validation: Candidate /respondentType PATIENT/GUARDIAN/OTHER only approved nonidentifying category; anonymous mode rejects identifying extras; minor-specific authority checked for identified follow-up only.

Acceptance (NOT RUN): Anonymous response does not require guardian identifier; small-cell combinations suppressed.

### F08.10 — Encounter terkait

Original G | PROPOSED / OWNER REVIEW

UI encounter_id; encounter_ref; K | DB C feedback.survey_submission.encounter_key only pseudonymous opt-in policy; never anonymous | API [G] pseudonymous encounter linkage not explicit; no identity for anonymous | Guard sumber: Hanya bila mode identified dan ada dasar pemrosesan.

DTO / ownership / validation: Candidate separate mode-specific linkage /encounterRef only for identified lawful purpose, pseudonymous scoped token via approved linkage service if authorized; anonymous never linkable, reject identifiers and telemetry correlation.

Acceptance (NOT RUN): Anonymous payload with encounter ID rejected; cross-patient lookup denied.

### F08.11 — Consent tindak lanjut

Original G | PROPOSED / OWNER REVIEW

UI followup_permission; boolean; K | DB G followup_permission only separate identified/pseudonymous consent/contact workflow; no link to anonymous response | API [G] separate identified followup permission/contact workflow absent | Guard sumber: Wajib sebelum menghubungi responden teridentifikasi.

DTO / ownership / validation: Candidate separate identified follow-up permission event with purpose, recipient scope, evidence, expiry/revocation and contact reference; no linkage back to anonymous response; boolean alone insufficient.

Acceptance (NOT RUN): Revocation prevents future contact; anonymous feedback cannot be deanonymized.

### F09.01 — Aset

Original R | PROPOSED / OWNER REVIEW

UI aset; asset_ref; W | DB C operations.asset_inspection.asset_id → operations.asset; reuse A09 | API [R] reportAssetCondition scoped asset parent A09 | Guard sumber: Harus berasal dari registri A09, tidak buat master baru.

DTO / ownership / validation: Reuse reportAssetCondition scoped assetId from A09 with current location/context and actual inspection event; no new master through inspection.

Acceptance (NOT RUN): Cross-org asset denied; retired asset not active for new routine use.

### F09.09 — Jenis pemeriksaan

Original G | PROPOSED / OWNER REVIEW

UI inspection_type; enum; W | DB G inspection_type vs maintenance_kind/checklist_revision_ref; explicit taxonomy if needed, separate calibration | API [G] inspectionType absent; checklist vs maintenance kind distinct | Guard sumber: routine/calibration/repair/post_repair.

DTO / ownership / validation: Candidate /inspectionType approved taxonomy distinguishing routine, calibration, repair, post-repair; checklist version and actual release approval separate; no status shortcut.

Acceptance (NOT RUN): Maintenance completed does not imply calibration valid or asset safe for clinical use.

### F10.04 — Penyelenggara

Original G | PROPOSED / OWNER REVIEW

UI penyelenggara; string/ref; W | DB G hr.training_session.trainer_ref / organizer_assignment_id; external organizer typed ref/name not identical trainer | API [G] trainerRef vs organizerAssignmentId; external organizer absent | Guard sumber: Internal/eksternal jelas, dengan bukti.

DTO / ownership / validation: Candidate /organizer oneOf internalAssignmentRef or approved externalOrganizationRef/verified name and evidence; trainerRef separate role; privacy minimized.

Acceptance (NOT RUN): Training organizer not automatically trainer or competent practitioner; expired assignment denied.

### F11.02 — Sampel Encounter

Original R | PROPOSED / OWNER REVIEW

UI sampel_encounter; encounter_ref[]; W | DB C quality.record_audit_sample.encounter_id + snapshot_ref; exact signed revisions | API [R] sample plan + holistikRecordRMEAuditResults /sampleId,/sourceRevisionRef; exact snapshot | Guard sumber: Daftar encounter yang lolos sampling, tidak satu string.

DTO / ownership / validation: Reuse sample plan and /sampleId,/sourceRevisionRef; candidate read /samples[] {encounterId,signedRevisionRef,snapshotRef,applicabilityRef}; sample selection approved, scope and immutable evidence.

Acceptance (NOT RUN): Later addendum does not silently rewrite prior audit sample; wrong tenant denied.

### F11.11 — Cakupan kelengkapan

Original G | PROPOSED / OWNER REVIEW

UI required_domain_set; enum[]; W | DB G checklist version + sample plan applicability; explicit versioned required domain set, not arbitrary UI toggles | API [G] required domain/applicability manifest absent | Guard sumber: assessment/diagnosis/soap/sign/consent/other sesuai jenis Encounter.

DTO / ownership / validation: Candidate /applicabilityManifestRef pins approved checklist version, service type, required domain set, exceptions and evidence; UI only projection, no arbitrary toggling.

Acceptance (NOT RUN): Missing required domain is gap, nonapplicable is N/A; missing data never assumed complete.

### F12.04 — Lingkup dokumen

Original G | PROPOSED / OWNER REVIEW

UI lingkup_dokumen; document_ref[]; W | DB G disclosure_request.document_id/document_version singular vs document_ref[]; candidate parent request + typed immutable items or one request per document, no broad access | API [G] documentId/version and requestedScope baseline; typed multi-document manifest absent | Guard sumber: Dokumen yang boleh diungkap; principle least privilege.

DTO / ownership / validation: Candidate typed immutable /documentItems[] {documentId,version,requestedScope,purposeRef} under authorized disclosure request; retain legacy single-document schema via versioning. Validate per item, least privilege and actual authority; no wildcard access.

Acceptance (NOT RUN): Request for one document cannot access another or later revision; unauthorized items denied/held per policy.

### F12.11 — Bukti penyampaian

Original G | PROPOSED / OWNER REVIEW

UI disclosure_evidence_id; file_ref; K | DB G disclosure_event.file_hash/outcome; proposed private delivery evidence ref separate from document file | API [G] private delivery evidence/ref and released hash shape absent | Guard sumber: Wajib saat disclosure sesuai SOP; PDF/hash dan bukti terima.

DTO / ownership / validation: Candidate /deliveryEvidenceRef and /releasedHash from exact redacted artifact and actual recipient/delivery event; private file storage, authorized retention; approval/print not delivery.

Acceptance (NOT RUN): Failed delivery not recorded as received; duplicate replay same evidence; no public unrestricted file.

### F12.13 — Redaction/penyaringan

Original G | PROPOSED / OWNER REVIEW

UI redaction_policy_id; policy_ref; K | DB G approved redaction policy version + released_scope_hash; explicit policy reference not modeled | API [G] redaction policy version/released_scope_hash absent; minimum necessary | Guard sumber: Wajib untuk kategori data yang tidak boleh dibuka seluruhnya.

DTO / ownership / validation: Candidate /redactionPolicyVersionRef and /releasedScopeHash pinned to approved release; server validates minimum necessary, source immutable; restricted review and reissue if scope changes.

Acceptance (NOT RUN): Unredacted or stale policy artifact cannot be released where required; revoke future access without claiming past disclosure erased.

### F13.02 — Jenis layanan

Original G | PROPOSED / OWNER REVIEW

UI jenis_layanan; enum[]; W | DB G analytics.report_run.scope_ref / report_result.group key; explicit service classification filter manifest not arbitrary query | API [G] allowlisted filters/scopeRef but typed service classification missing | Guard sumber: Jenis layanan tercakup jelas; jangan agregasi tanpa definisi.

DTO / ownership / validation: Candidate /scopeManifestRef and typed /serviceClassificationCodes from allowlisted report definition, version, org and as-of cutoff; no arbitrary query; suppression and authorization.

Acceptance (NOT RUN): Invalid filter rejected; report re-run with same snapshot reproducible; no cross-tenant data.

### F14.01 — Jenis resource FHIR

Original R | PROPOSED / OWNER REVIEW

UI jenis_resource_fhir; enum; W | DB C integration.external_reference.remote_type / entity_type; identity mapping distinct terminology | API [R] holistikListIntegrationMappings typed remote/local kind; exact shape | Guard sumber: Patient/Practitioner/Organization/Location/Encounter/Observation/Condition/Medication* sesuai use-case aktif.

DTO / ownership / validation: Read /localEntityKind,/remoteType,/targetConnectionId,/namespace from typed identity mapping; separate terminology mapping, provider and environment; actual resource allowed only by active routing contract.

Acceptance (NOT RUN): FHIR Patient mapping cannot satisfy BPJS member or SEP mapping; wrong target denied.

### F14.03 — ID eksternal

Original R | PROPOSED / OWNER REVIEW

UI id_eksternal; FHIR id; K | DB C integration.external_reference.remote_id + reference_revision.remote_id; official returned/verified ID | API [R] holistikListIntegrationMappings masked remote ref; official verification only | Guard sumber: Wajib setelah mapping sukses; boleh null pada pending/blocked.

DTO / ownership / validation: Read /verifiedRemoteRef {referenceId,revision,remoteType,maskedRemoteId?,verificationStatus,verifiedAt}; full ID only authorized minimum purpose, nullable pending. Never free editable or fabricated external ID.

Acceptance (NOT RUN): Wrong environment/revision or unverified ID blocks dependent delivery; no fake ACK.

### F15.02 — ID transaksi lokal

Original R | PROPOSED / OWNER REVIEW

UI id_transaksi_lokal; uuid; A | DB C integration.delivery_item.source_id/source_kind/source_revision/variant_key; actual local source | API [R] listIntegrationJobs /eventId,/sourceRevision; exact typed source/id/variant detail review | Guard sumber: Outbox job ID server; berbeda dari Encounter dan remote ID.

DTO / ownership / validation: Read /deliveryItemId,/source {kind,id,revision,variantKey},/eventId and target connection; separate Encounter, outbox event, job and remote ID. Server scope and exact source key.

Acceptance (NOT RUN): Two targets or variants not collapsed; same logical item retry uses same item identity.

### F15.06 — Kode respons

Original R | PROPOSED / OWNER REVIEW

UI kode_respons; string/code; K | DB C integration.delivery_attempt.http_status/outcome_code; target-specific semantic validation | API [R] holistikGetIntegrationJob attempt metadata; httpStatus/outcomeCode shape review | Guard sumber: Terisi saat HTTP/API response ada; timeout mungkin null.

DTO / ownership / validation: Read /attempts[] {attemptId,httpStatus?,outcomeCode?,classification,contractVersionRef}; HTTP success not business success; timeout may null, safe redacted error.

Acceptance (NOT RUN): HTTP 200/business reject never ACK; possible mutation/decode failure enters ambiguous reconciliation.

### F15.08 — Waktu percobaan

Original R | PROPOSED / OWNER REVIEW

UI waktu_percobaan; datetime; A | DB C integration.delivery_attempt.started_at/finished_at; attempt grain, last attempt projection | API [R] holistikGetIntegrationJob attempt metadata started/finished shape review | Guard sumber: Timestamp setiap attempt, bukan replace attempt pertama.

DTO / ownership / validation: Read /attempts[]/startedAt,/finishedAt nullable while active, exact immutable per-attempt timestamps and fence; projection of first/last/next times separate.

Acceptance (NOT RUN): Retry appends attempt and retains first timestamp; stale fence cannot mutate newer attempt state.

### F15.10 — Remote resource ID

Original R | PROPOSED / OWNER REVIEW

UI remote_resource_id; FHIR id; K | DB C integration.external_reference.remote_id via delivery_item.remote_reference_id + validated attempt; no fake ACK | API [R] verified remote ref from accepted exact item/attempt; no fake ACK | Guard sumber: Wajib setelah success/ACK ketika tersedia dari response.

DTO / ownership / validation: Read /remoteReference {referenceId,revision,verifiedRemoteIdMasked?,verificationStatus} linked accepted exact source revision and target; authorized full ID only when needed, ACK requires provider business success and required ref per contract.

Acceptance (NOT RUN): Old ACK cannot satisfy newer source revision; missing required remote ID remains blocked/ambiguous, not success.

## Integration Control Center and delivery

Integration Control Center: read scoped connection/target, source kind/id/revision, variant, contract/mapping version, dependency state, safe classification, age, attempt history and reconciliation evidence. Existing validateIntegrationJob/sendIntegrationJob/retryIntegrationJob/reconcileIntegrationJob commands retained, backend validates role/purpose/expectedVersion and reason. Do not expose raw payload/secret, manually set ACK, or directly delete evidence. Only definitive safe retry per approved contract (bounded backoff/jitter and provider policy). Possible remote mutation on timeout, 5xx or decode error -> ambiguous; readback approved business key, compare exact revision and remote state, otherwise authorized reconciliation. HTTP 200 not semantic success, required external reference validated where applicable, fence plus exact revision required. Auth/decode failure pauses affected connection, credential rotation uses original attempt version, tenant/env separation. Inbound gateway authenticates configured connection rather than org body; atomic receipt+business effect, stable approved provider event/business key plus payload hash; conflicting replay quarantine/explicit version. 202 accepted not provider ACK. Monitor expected_delivery_state_asof from applicable committed source and pinned rule, independent actual item/attempt grain; exact ACK ratio, missing/blocked/ambiguous/stale, queue age, business rejection, latency and replay conflict. Incomplete manifest UNKNOWN, N/A excluded, no count per attempt. Distinguish local workflow, remote delivery, partner clinical acceptance, adjudication, settlement. PCare, VClaim, queue, PRB/Apotek, E-Klaim and FHIR actor/contract conditional. No invented routes, current auth algorithm or production endpoints; Doc03A historical candidates not verified. Recovery restores source/outbox/checkpoints with target paused, reconcile external effects before resume, no blind replay; audit/report/export restricted and as-of snapshot reproducible.

## BPJS, FHIR, ETL, accreditation and sprint alignment

S14 reporting/Patient360/ETL; S15 SATUSEHAT delivery; S16 BPJS/E-Klaim applicable delivery; S17 F01–F08 quality/incident/risk/PPI/feedback; S18 F09–F13/F16 asset competency, audit, SOP/CAPA, disclosure, reporting and partner evaluation; S19 security/DR and audit recovery; S20 dual-clinic/non-JKN UAT. Foundation tenant/auth/permission from S01–03, clinical signed source S04–07, financial grain S08, pharmacy actual S09–12, referral S13. Doc39 QLT-01–11 G50–60 and ENT-01–12 G61–72, JKN-01–10 candidate families: independent cohort/source/metric version/cutoff and event/ingestion watermark, exact expected vs actual, no fanout; validated report run/snapshot/export; F16 actual clinical acceptance and reviewed returned results, not delivery ACK. Doc38 CE-239–255 and canonical domain owners; FR-031/032/042/067/078/079/082 integration and domain FR through Doc41. EP TKK/PKP/PMKP internal candidate references not official compliance; validate clinic pratama/utama applicability and evidence per standard, no copying hospital EP. FHIR Observation/AdverseEvent/Device/PractitionerRole only actual relevant approved use-case; operational aggregate or survey not patient Observation, disclosure not automatic Consent/DocumentReference or BPJS WS RME; authorized minimum data only.

## Synthetic acceptance

Synthetic acceptance NOT RUN: F-Q01 approved metric grain and zero denominator; F-Q02 missing data UNKNOWN; F-Q03 incident notification and actual escalation distinct; F-Q04 protected incident and authorized CAPA review; F-Q05 shared PPI risk no diagnosis; F-Q06 complaint response delivery vs resolution; F-Q07 anonymous survey rejects encounter/contact and suppresses rare combinations; F-Q08 asset calibration vs release; F-Q09 training attendance not clinical privilege; F-Q10 signed audit snapshot and addendum; F-Q11 minimum disclosure, redaction, revocation; F-Q12 report as-of and tenant isolation; F-Q13 namespace/environment and mapping dependency; F-Q14 possible mutation timeout readback before retry; F-Q15 fenced stale ACK denied; F-Q16 inbound duplicate/conflicting hash; F-Q17 credential rotation, target pause and wrong environment denied; F-Q18 recovery external reconciliation before replay; F-Q19 actual partner acceptance not transport ACK; F-Q20 expected vs ACK missing source and exact revision. All design only.

## C3 handoff

123/123 G and 58/58 R proposed dispositions reviewed; original classifications retained. Independent ID-level audit of all five increments against source required. C4 field traceability and C5 technical freeze readiness follow; provider contracts, authorized sandbox, owner approval, compatible lint and executed tests OPEN.