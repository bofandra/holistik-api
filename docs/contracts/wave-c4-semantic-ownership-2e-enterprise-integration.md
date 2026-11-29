# Wave C4 semantic ownership 2E — Enterprise & integration

29 November 2026 | DESIGN REVIEW ONLY. Source: C3-05, Doc33 API quality/operations, Doc36 API integration/analytics, Doc40 and PR1 lexical crosswalk pinned at 6b42c999392d7df976e622a3ae7997dfe3779c97. All 38 IDs have no exact PR1 catalog reference; Doc33/36 candidates and historical baseline P25/P26/P30/P31/P32 are not published PR1 routes. Original 27 G / 11 R preserved. Disposition: 9 REUSE, 24 DTO, 4 PARTIAL, 1 MISSING. No new operationId or approved schema.

## Field ownership and acceptance (NOT RUN)

| ID | Original | Disposition | Existing owner candidate | DTO/validation decision | Synthetic acceptance |
|---|---|---|---|---|---|
| F01.01 | G | REUSE | Doc33 createSafetyMeasure / holistikApproveIndicatorDefinition | Existing code/name; max160 nonblank, scoped stable code, immutable version label. | Duplicate code denied; prior name remains. |
| F01.02 | G | DTO | Doc33 createSafetyMeasure | Existing purpose; explicit operationalDefinition population/grain/exclusions/cutoff/missing-data and approved rule refs; no free SQL. | Missing grain blocks approval. |
| F01.03 | G | REUSE | Doc33 createSafetyMeasure | Existing numeratorRuleRef; approved version and dataset grain; no manual count override. | Unknown rule denied; unique actual events. |
| F01.04 | G | DTO | Doc33 createSafetyMeasure / holistikGetIndicatorRun | Existing denominatorRuleRef and zero-denominator null; metricKind and count-only exception explicit; incomplete UNKNOWN. | Zero denominator N/A; incomplete not compliant. |
| F01.06 | G | DTO | Doc33 createSafetyMeasure / calculateQualityIndicator | Existing sourceDatasetRef singular; pin approved multi-input dataset manifest with grain/owner/version/completeness; no arbitrary joins. | Incompatible grain blocks run. |
| F01.07 | G | REUSE | Doc33 createSafetyMeasure | Existing target, unit, direction, multiplier; approved version only; absent target unknown, never invented. | Incompatible units denied. |
| F01.12 | G | REUSE | Doc33 createSafetyMeasure | Existing ownerAssignmentId; active scoped assignment distinct from actual verifier/signer. | Expired/cross-org denied. |
| F02.08 | G | PARTIAL | Doc33 reviewSafetyIncident / holistikLinkIncidentSource | EscalationRef exists, actual notification attempt/recipient/channel/outcome/evidence lifecycle not explicit; separate urgent action and delivery proof; no generic BPJS notification. | Failed notice not delivered; urgent escalation remains actionable. |
| F02.11 | G | PARTIAL | Doc33 holistikGetIncident / reviewSafetyIncident | Read derived confidentiality policy/version; restricted detail exists; reclassification lifecycle not explicit, no generic downgrade. | Unauthorized downgrade and read denied. |
| F03.01 | R | REUSE | Doc33 holistikCreateInvestigation | Existing incident parent path; pin source revision and authorized reviewer; D18/F02 canonical incident. | No second incident; wrong tenant denied. |
| F04.02 | G | DTO | Doc33 holistikAssessRisk | Existing rationale; typed contributingFactors with category/description/evidence refs; no inferred causality. | Unverified links cannot assert cause. |
| F04.03 | G | DTO | Doc33 holistikAssessRisk | impactDescription distinct from existing impactCode and pinned matrix; no automatic scoring from narrative. | Narrative edit does not change approved score. |
| F05.07 | G | PARTIAL | Doc33 holistikRecordPPIObservation / addSafetyAction | Existing evidenceRef and shared CAPA; finding/opportunity/checklist link and conditional follow-up lifecycle need exact binding; no duplicate CAPA. | Noncompliance routes follow-up; missing observation not pass. |
| F06.01 | R | DTO | Doc33 holistikCreatePPIProgram | Existing surveillanceScope/riskLinks; typed settingCode/unitId active scope; no duplicate risk. | Wrong-org or inactive unit denied. |
| F06.03 | G | DTO | Doc33 holistikAssessRisk / holistikCreatePPIProgram | Reuse F04 contributingFactors through canonical risk link; no second editable factor source. | PPI reuses same risk ID. |
| F06.08 | R | DTO | Doc33 holistikGetIndicatorRun / holistikCreatePPIProgram | Existing indicatorVersionRefs; read exact indicatorRunRef, source snapshot and cutoff; deviation follow-up, not diagnosis. | Late observation new run revision. |
| F07.08 | G | DTO | Doc33 holistikResolveComplaint / holistikRespondComplaint | Existing resolutionCode, reason, communicationRef and responseText; conditional resolution evidence and expectedVersion; delivery distinct. | Draft response not delivered or accepted. |
| F07.09 | G | DTO | Doc33 holistikRespondComplaint / holistikGetFeedbackCase | Existing communicatedAt/outcome; firstCommunicatedAt derived from actual verified communication, attemptedAt distinct. | Failed attempt not actual response SLA unless metric explicitly measures attempts. |
| F07.12 | G | REUSE | Doc33 holistikRespondComplaint | Existing channelCode; approved recipient/purpose and minimum content; do not log private contact. | Unauthorized channel denied. |
| F08.02 | G | DTO | Doc33 holistikSubmitSurvey | Existing unitId; approved coarse serviceClassificationCode at survey version, anonymity assessment. | Rare category suppressed/generalized. |
| F08.05 | G | DTO | Doc33 holistikSubmitSurvey | Approved nonidentifying respondentType; anonymous rejects identifiers; identified minor follow-up uses verified authority. | No guardian identifier required in anonymous mode. |
| F08.10 | G | PARTIAL | Doc33 holistikSubmitSurvey | Anonymous identity rejection exists; identified lawful encounter linkage or approved scoped pseudonymous token not explicit; no identity/telemetry correlation for anonymous. | Anonymous encounter ID rejected. |
| F08.11 | G | MISSING | Doc33 holistikSubmitSurvey / holistikRespondComplaint (not consent owner) | Separate identified follow-up permission/expiry/revocation/contact workflow absent; verify shared consent owner scope before new operation; no link to anonymous response. | Revoked permission blocks future contact. |
| F09.01 | R | REUSE | Doc33 reportAssetCondition | Existing asset parent from A09, actual inspection and context; no new asset through inspection. | Retired or wrong-org asset denied. |
| F09.09 | G | DTO | Doc33 reportAssetCondition / holistikRecordCalibration / markFacilityReady | Explicit inspectionType vs maintenanceKind, checklist revision; calibration and release remain independent. | Maintenance not proof of readiness. |
| F10.04 | G | DTO | Doc33 holistikCreateTrainingSession | Existing organizerAssignmentId and trainerRef; typed internal/external organizer and evidence, versioned schema. | Organizer not automatically trainer/privileged. |
| F11.02 | R | REUSE | Doc33 holistikSampleMedicalRecords / holistikRecordRMEAuditResults | Existing sample plan and sampleId/sourceRevisionRef; immutable exact signed snapshot and selection provenance; read shape review. | Later addendum does not rewrite sample. |
| F11.11 | G | DTO | Doc33 holistikCreateMedicalRecordAudit / holistikRecordRMEAuditResults | Pin applicabilityManifestRef, required domains/exceptions and checklist revision; no UI override. | Missing required domain is gap; N/A explicit. |
| F12.04 | G | DTO | Doc33 P30 discloseClinicalDocumentProposed / holistikApproveDisclosure | Existing single documentId/version/purpose; candidate immutable typed documentItems with per-item authority; versioned compatibility; request vs release semantics open. | No wildcard or later revision access. |
| F12.11 | G | DTO | Doc33 holistikReleaseDisclosure | Actual delivery evidence described; type private deliveryEvidenceRef, releasedHash and outcome, exact artifact/recipient. | Approval or failed delivery not received. |
| F12.13 | G | DTO | Doc33 holistikApproveDisclosure / holistikReleaseDisclosure | Pin redactionPolicyVersionRef/releasedScopeHash, approved minimum scope; immutable artifact; revoke future access only. | Stale or unredacted artifact blocked where required. |
| F13.02 | G | DTO | Doc36 createReport / holistikGetReportRun | Existing scopeRef/allowlisted filters; typed service classification + scope manifest version/cutoff/suppression. | Invalid filter denied; same snapshot reproducible. |
| F14.01 | R | DTO | Doc36 holistikListIntegrationMappings | Typed localEntityKind/remoteType/connection/namespace; identity separate from terminology; active routing only. | FHIR Patient not BPJS member mapping. |
| F14.03 | R | DTO | Doc36 holistikListIntegrationMappings / holistikVerifyIdentityMapping | Verified reference/revision/type/status/time; remote ID masked, full ID minimum authorized; pending null. | Wrong env/unverified ref blocks dependent send. |
| F15.02 | R | DTO | Doc36 P25 listIntegrationJobs / holistikGetIntegrationJob | Existing eventId/sourceRevision; typed source kind/id/revision/variant, target and deliveryItemId; distinct event, encounter, remote ID. | Two target variants distinct; same logical retry item. |
| F15.06 | R | DTO | Doc36 holistikGetIntegrationJob / holistikListIntegrationAttempts | Existing httpStatus/outcomeClass; safe business outcome code and contract version, nullable HTTP on timeout. | HTTP 200 business reject not ACK. |
| F15.08 | R | REUSE | Doc36 holistikListIntegrationAttempts | Existing attemptNo, startedAt/finishedAt; immutable per-attempt, nullable finish while active, fenced writes; first/last derived. | Retry appends; stale fence rejected. |
| F15.10 | R | DTO | Doc36 holistikGetIntegrationJob / reconcileIntegrationJob | Verified remote reference/revision/status from exact accepted source and target; masked projection, required ref contract-bound. | Late ACK cannot advance new revision; missing required ID not success. |

## Enterprise control and delivery invariants

- CE-239 outbox committed atomically with source/audit; CE-240 consumer state derived; CE-247 sole delivery_item sending authority, CE-248 dependencies, CE-249 exact frozen payload, CE-250 fenced attempt. CE-241/242 verified references, CE-243/244 tenant/provider/service/direction/env connection and contract version, CE-245/246 route/map; CE-251/252 reconcile and CE-253 inbound dedupe; CE-255 candidate idempotency record subject to exact schema verification. No second sender from frontend, report, clinical or finance module. P25 read projection, P26 schedules same logical item only. validate/send/retry/reconcile/rebuild Doc36 candidates retain semantic separation; rebuild only provably unsent, sent correction originates new source revision.
- Local saved, applicable, mapping blocked, queued, in flight, ambiguous, definitive retryable, rejected, acknowledged, clinical acceptance, adjudication, settlement are separate states/axes. Canonical enum review pending. HTTP success alone not semantic ACK. Retry only if authoritative contract classifies safe, bounded budget and backoff, same pinned payload/target, dependency/lease/credential checks. Possible mutation timeout/5xx/decode error => ambiguous, authorized readback exact identity/revision; no blind resend or manual ACK. Old fence or revision cannot advance newer item; preserve evidence. Inbound authenticated connection determines tenant; atomic receipt/effect, stable event/business key + hash, conflict quarantined; no raw secret/PHI in UI/log. DR restore paused target and reconcile external effects before resume.
- Non-JKN no JKN delivery; FKTP and FKRTL capability/contract/effective service date gate PCare, queue, VClaim, PRB, Apotek, E-Klaim and FHIR use-case separately. No invented provider route, signing algorithm, code, idempotency/search capability or official mandatory field. SATUSEHAT RME and Rujukan distinct from BPJS delivery; transport ACK not partner clinical acceptance, claim adjudication, or settlement. Clinical care independent of provider availability.
- Expected delivery computed from applicable committed exact source revision + pinned rule at as-of cutoff; actual delivery item and attempt separate grain. Proposed metric exact ACK / applicable expected items, denominator zero N/A, incomplete cohort UNKNOWN, blocked/ambiguous/missing/stale displayed separately; do not count retries as new cases. FHIR identity and terminology separate, BPJS mapping separate namespaces. No automatic FHIR Observation for operational metrics/survey, no automatic disclosure/Consent/WS RME. Report run, quality run and export pinned snapshots, versioned definitions, suppression, role/purpose, private evidence; no arbitrary SQL, no manual overwrite of results. Anonymous feedback never linkable; identified follow-up distinct purpose and consent/authority.
- Trace: Doc38 CE-239–255; Doc39 QLT-01–11/G50–60, ENT-01–12/G61–72, JKN-01–10 and exact expected/actual as-of conceptual only. FR-031/032/042/067/078/079/082 and TR-11/12 links, internal EP TKK/PKP/PMKP unverified. S14 ETL/reporting, S15 SATUSEHAT, S16 BPJS, S17 quality, S18 operations/disclosure, S19 security/DR, S20 dual clinic/non-JKN UAT. F16 partner evaluation existing Doc33 owner, no new G/R field in this increment. No internal lab. No physical schema or provider approval.

## Cross-domain synthetic acceptance (NOT RUN)

- EN-X01 approved metric version/grain, zero denominator N/A, incomplete UNKNOWN.
- EN-X02 urgent escalation separate from notification delivery.
- EN-X03 restricted incident classification and independent CAPA verification.
- EN-X04 PPI risk shared and no clinical diagnosis from audit.
- EN-X05 complaint resolution versus actual response.
- EN-X06 anonymous rejects encounter/contact/telemetry linkage; small cell suppression; revocation identified only.
- EN-X07 maintenance/calibration/release separate; training not automatic IAM privilege.
- EN-X08 audit exact signed version; later addendum does not overwrite.
- EN-X09 per-item disclosure authority/redaction/private artifact/delivery; revoke future access.
- EN-X10 report as-of reproducible, tenant and purpose scoped, no formula injection in export.
- EN-X11 provider/env/namespace and mapping dependency exact; no automatic fallback.
- EN-X12 HTTP 200 business reject not ACK; ambiguous timeout readback before retry.
- EN-X13 stale fence/late ACK cannot advance latest source revision.
- EN-X14 inbound duplicate hash no repeat effect; conflicting replay quarantine.
- EN-X15 credential rotation and target pause; wrong environment rejected.
- EN-X16 restore paused target, reconcile remote effect before replay.
- EN-X17 actual partner clinical acceptance, adjudication and remittance separate from ACK.
- EN-X18 non-JKN no BPJS, applicable FKTP/FKRTL channel only, care independent.
- EN-X19 expected vs actual exact revision, missing item visible, retries not denominator.
- EN-X20 scope/role/purpose and evidence access; no browser provider credentials.

38 field tests + 20 cross-domain = 58 NOT RUN. Cumulative review 181/181 (100% coverage, not semantic approval or readiness). IMP-06/08 and CC-01–07 OPEN. Next C4 closure audit: independent field/classification/disposition comparison across five increments, consolidate unresolved lifecycle and compatibility blockers, assign candidate owner and Wave D propagation only after review. No OpenAPI/Postman/runtime/DDL/main changes or merge.
