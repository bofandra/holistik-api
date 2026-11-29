# Wave C5-B4 — Enterprise, quality, privacy & accreditation dependency decisions

29 November 2026 | REVIEW / design only. Continuation C5-B3 3038b122f7eee77b52c775832cdef850f9146d3e. Sources C4 2E and closure audit, Doc33 and Doc36 API text owners, Doc38/39/40/41 conceptual contracts. Dual Clinic Ready non-lab enterprise. 38 field dispositions, 27 G/11 R unchanged; three exception packages CL-18–20 (five field IDs). All 38 lack exact PR1 catalog reference at pinned 6b42c999392d7df976e622a3ae7997dfe3779c97 per C4 audit; no new route/operationId. No external contract validation.

## 1. Lifecycle decisions

Common mutation guard: trusted tenant/actor/assignment, purpose-specific privilege, approved policy release, expectedVersion, canonical request hash and scoped idempotency. Stable business key prevents duplicate domain effects; distinct notification delivery attempts retain evidence. State+audit+applicable outbox atomic. No generic report, incident or feedback role implies access to patient/contact/raw clinical records. Candidate fields below are proposed semantic payloads, not approved wire DTO.

| Package | Proposed owner / candidate DTO (semantic only) | Lifecycle and authority |
|---|---|---|
| CL-18 P0 / F02.08 F02.11 | Quality/Safety and Privacy. Notice intent {incidentRef,incidentRevision,recipientRoleRef,purposeCode,channelCode,minimumContentRef,policyVersion,expectedVersion}; attempt {noticeRef,attemptNo,attemptedAt,outcomeCode,evidenceRef}; receipt {noticeRef,recipientRef,receivedAt,evidenceRef}. Reclassification {incidentRef,fromPolicyVersion,toClassCode,reason,evidenceRef,expectedVersion}. | Notice pending → attempted → delivered/failed/unknown; actual receipt separate if policy requires. Urgent escalation independent. Reclassification proposed → reviewed → approved/rejected; only authorized confidentiality owner; audit before/after, reevaluate future projections and grants; no deletion of prior evidence or general downgrade. |
| CL-19 P1 / F05.07 | Quality/PPI. Bind verified observation {auditRef,opportunityKey,checklistRevision,criterionKey,result,observationRevision,evidenceRef}; shared finding/action link {sourceRef,sourceRevision,findingCode,actionRef,reason,expectedVersion}. | observed → submitted → verified/corrected; conditional follow-up per approved rule; noncompliant → finding/action or explicitly approved exception; missing != pass; N/A approved. Reuse addSafetyAction and independent verification, no duplicate CAPA. |
| CL-20 P0 / F08.10 F08.11 | Feedback/Privacy; identified-only link {responseRef,encounterRef,purposeCode,authorityEvidenceRef,policyVersion,expectedVersion}; follow-up permission {subjectRef,recipientRef,scope,allowedChannelCodes,validFrom,validUntil,authorityEvidenceRef,consentRef?,expectedVersion}. Verify shared consent owner can express exact purpose before selecting any new command. | Anonymous mode immutable, no patient/encounter/contact/identity-resolvable token or telemetry linkage. Identified link only under approved lawful basis and purpose; grant active → expired/revoked. Recheck at actual dispatch, revoke future contact; prior audit remains. No conversion of anonymous response to identified; no payer/treatment consent inference. |

## 2. Existing ownership and compatibility

| Trace group | Existing Doc33/36 text owner (not PR1 published route) | Required guard / source of truth |
|---|---|---|
| F01 / indicator | createSafetyMeasure; holistikApproveIndicatorDefinition; calculateQualityIndicator; holistikGetIndicatorRun; holistikVerifyIndicatorRun; publishSafetyMeasure | Versioned population/grain/rules, approved dataset manifest, no free SQL; denominator zero N/A, incomplete UNKNOWN. |
| F02/03 / incident | reportSafetyIncident (P31); reviewSafetyIncident; holistikGetIncident; holistikLinkIncidentSource; holistikCreateInvestigation; holistikReviewInvestigation | One source occurrence, urgent action separate; CL-18 notice/reclassification gaps; restricted case evidence. |
| F04/05/06 / risk, PPI, CAPA | holistikAssessRisk; holistikRecordPPIObservation; holistikSubmitPPIAudit; holistikVerifyPPIAudit; holistikCreatePPIProgram; addSafetyAction | Risk matrix and checklist release, actual observation not diagnosis, one shared action; CL-19. |
| F07/08 / feedback | holistikRespondComplaint; holistikResolveComplaint; holistikSubmitSurvey; holistikGetSurveyAggregate; holistikGetFeedbackCase | Draft response != actual communication, anonymous segregation, suppression, CL-20 permission/expiry. |
| F09/10 / operations | reportAssetCondition (C4 text owner, exact route not confirmed); holistikRecordCalibration; holistikCreateTrainingSession; holistikVerifyCompetency | Maintenance, calibration and release distinct; training/competency not automatic IAM privileges. |
| F11 / RME audit | holistikCreateMedicalRecordAudit; holistikSampleMedicalRecords; holistikRecordRMEAuditResults; holistikApproveRMEAudit | Exact signed sample/version and selection provenance; findings to clinical addendum, no signed note overwrite. |
| F12 / disclosure | discloseClinicalDocumentProposed (P30); holistikVerifyDisclosureAuthority; holistikApproveDisclosure; holistikReleaseDisclosure; holistikRevokeDisclosure | Request vs legacy immediate disclosure unresolved; per-item exact revision, legal basis, recipient, minimal scope, redaction, private artifact and actual release evidence. |
| F13 / reports | createReport; holistikGetReportRun; holistikReconcileReport; holistikGetDashboard | Versioned definition/snapshot, allowlisted filters, suppression and source lineage; dashboard not approved report. |
| F14 / mappings | holistikListIntegrationMappings; holistikRequestMappingReview; holistikVerifyIdentityMapping; holistikPublishMappingRelease | Tenant/facility/provider/env/namespace typed; identity != terminology. Resolve shared mapping owner and alias. |
| F15 / delivery | listIntegrationJobs (P25); retryIntegrationJob (P26); holistikGetIntegrationJob; holistikListIntegrationAttempts; reconcileIntegrationJob; holistikRebuildUnsentIntegrationJob | CE-247 sole logical sender; exact frozen revision, fenced lease, safe outcome, ambiguous reconciliation; rebuild provably unsent only. |
| F16 / partner evaluation | holistikEvaluateReferralPartner; holistikReviewPartnerEvaluation | No new G/R field in this increment; actual clinical acceptance, not transport ACK. |
| Cross-cutting | holistikCreateControlAssessment; holistikRegisterEvidence; holistikLinkAccreditationEvidence; holistikReviewControlAssessment | Internal verified evidence not official accreditation pass; approved applicability and EP version; shared CAPA. |

P30/31/32 and P25/26 are historical baseline IDs, not an assertion of PR1 catalog inclusion. Doc33/36 textual bearer/envelope/409 conventions remain subject to C5-A cookie+CSRF and version/error migration CC-01/05; no browser bearer fallback proposed. No new route assignment. Do not add a second master, CAPA, disclosure, survey consent, or delivery sender.

## 3. Field crosswalk (preserve C4 originals)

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

## 4. Profile, evidence and integration boundaries

| Profile | Shared local workflow | External boundary |
|---|---|---|
| Non-JKN | Quality, risk, incident, complaint, survey, accreditation and reporting | No JKN dispatch. Applicable SATUSEHAT independently. |
| FKTP JKN | Same owners and evidence; quality metrics may use eligible PCare/queue/NC/CAP facts under approved definition | Verified facility capability and effective contract only; incident/feedback is not automatic BPJS notification. |
| FKRTL JKN | Same owners; applicable SEP/claim/queue facts as separate read-only financial or operational evidence | Verified VClaim/queue/claim channels only. Technical ACK != clinical acceptance, adjudication or settlement. |

Source chain: source event/revision → approved applicability/routing rule → CE-239 outbox → CE-247 logical delivery item → CE-248 dependency / CE-249 frozen payload → CE-250 fenced attempt → CE-251/252 reconcile → CE-253 authenticated inbound dedupe. CE-241/242 verified references, CE-243/244 connection/contract, CE-245/246 rule/map, CE-255 candidate command record. Never dispatch from report/UI/quality/clinical/finance independently. Notification to an authorized incident recipient is a separate purpose-specific local workflow; if external dispatch applies it must use approved shared delivery infrastructure, not duplicate BPJS sender.

For ambiguous possible remote commit, pause logical item; verify authorized readback exact identity/revision and evidence; no blind replay or manual ACK. Stale fence or older revision cannot advance newer item. Retry bounded by verified contract and safe outcome. Inbound same scoped event/business key + same hash no duplicate effect; conflicting hash quarantine. DR target paused until remote effects reconciled. No provider secret or raw PHI in logs/browser.

Expected delivery at asOfAt = distinct applicable committed source revision + target/variant under pinned effective rule. Actual item and attempt separate grains. Proposed exact ACK ratio numerator exact acknowledged expected items, denominator applicable expected items; zero N/A, incomplete UNKNOWN. Show missing, blocked, ambiguous, rejected and stale separately; never count retry as new delivery. Report definition/snapshot and data-quality status pinned; audit provenance immutable; late facts require new run revision. Use suppression including complementary cells where needed; no arbitrary SQL, no identity reconstruction from anonymous data.

Trace: Doc38 CE-239–255; Doc39 QLT-01–11/G50–60, ENT-01–12/G61–72 and JKN-01–10; physical columns/events/watermarks remain C5-C work. FR-031/032/042/067/078/079/082 and TR-11/12 inherited from C4. Internal TKK/PKP/PMKP evidence candidate; official EP version and exact FR binding unverified. S14 ETL/reporting, S15 SATUSEHAT, S16 BPJS, S17 quality, S18 operations/disclosure, S19 security/DR, S20 dual clinic UAT. No internal lab. No automatic FHIR Observation for survey/operational KPI or automatic Consent/disclosure/WS RME; only verified applicable profile and publisher.

## 5. Synthetic acceptance (NOT RUN)

| Fixture | Scenario | Expected |
|---|---|---|
| B4-01 / CL-18 | Urgent patient harm; notification service offline | Clinical escalation proceeds, notice pending/failed separately |
| B4-02 / CL-18 | Notification draft without attempt | Not notified; no actual communication time |
| B4-03 / CL-18 | Failed delivery followed by verified delivery | Two immutable attempts, first actual communicatedAt from verified evidence |
| B4-04 / CL-18 | Technical provider ACK without recipient receipt | Transport acknowledged only, receipt unknown |
| B4-05 / CL-18 | Same notice key/hash replay | One logical notice, no duplicate side effect |
| B4-06 / CL-18 | Changed recipient on same key | Conflict; distinct authorized purpose/revision needed |
| B4-07 / CL-18 | Generic incident role reads restricted case | Denied; sanitized summary only where authorized |
| B4-08 / CL-18 | Unauthorized downgrade of confidentiality | Denied, audit; previous policy remains |
| B4-09 / CL-18 | Approved downgrade with open export/access grant | Re-evaluate future access; preserve previous disclosure history |
| B4-10 / CL-18 | Concurrent reclassification with stale expectedVersion | Reject stale write |
| B4-11 / CL-18 | D18 medication incident and F02 same source occurrence | One canonical incident; linked source, not duplicate case |
| B4-12 / CL-19 | Noncompliant PPI observation verified | One shared finding/action or documented approved exception |
| B4-13 / CL-19 | Missing required observation | Unknown/gap; not compliant |
| B4-14 / CL-19 | N/A without approved reason | Reject finalization |
| B4-15 / CL-19 | Duplicate opportunity key | Same logical observation, no duplicate numerator or CAPA |
| B4-16 / CL-19 | Changed checklist release after audit | Historical run retains checklist release |
| B4-17 / CL-19 | CAPA owner attempts self-verification contrary to policy | Reject; independent verification required |
| B4-18 / CL-19 | Late correction to verified observation | New revision and indicator run; prior results immutable |
| B4-19 / CL-20 | Anonymous survey includes encounter or contact field | Reject; no identity link |
| B4-20 / CL-20 | Anonymous free text contains identifying content | Restricted review/redaction or reject per approved policy; no broad export |
| B4-21 / CL-20 | Anonymous invitation token is identity-resolvable | Reject anonymous mode; no identity correlation |
| B4-22 / CL-20 | Rare survey subgroup | Suppress cell and complementary aggregates where required |
| B4-23 / CL-20 | Identified survey with no follow-up permission | Record only lawful survey purpose; no contact |
| B4-24 / CL-20 | Permission scope or channel differs from contact action | Reject |
| B4-25 / CL-20 | Permission revoked after contact queued | Recheck at dispatch; cancel unsent contact |
| B4-26 / CL-20 | Expired permission or changed recipient | No dispatch; new lawful grant required |
| B4-27 / CL-20 | Authorized guardian follow-up for minor | Verify authority and scope; do not require identity in anonymous mode |
| B4-28 / CL-20 | Identified encounter belongs to other org | Deny linkage |
| B4-29 / CL-20 | Consent grant is not care or payer authorization | No change to treatment/coverage states |
| B4-30 / CL-20 | Survey response linked to complaint by explicit lawful workflow | Shared case owner; no retroactive identity reconstruction |
| B4-31 / cross-domain | Zero denominator vs missing input | N/A vs UNKNOWN; no invented compliance |
| B4-32 / cross-domain | Repeated report run same source/definition cutoff | Reproducible results, no duplicate grain |
| B4-33 / cross-domain | Later signed clinical addendum after audit | Pinned sample unchanged, new audit revision if needed |
| B4-34 / cross-domain | Disclosure approved, not delivered | Not disclosed; per-item exact revision and redaction proof |
| B4-35 / cross-domain | Disclosure revoked after release | Future access denied; past delivery preserved |
| B4-36 / cross-domain | FHIR and BPJS external IDs collide | Distinct namespace/provider/env mapping |
| B4-37 / cross-domain | HTTP 200 with business rejection | Rejected, not ACK |
| B4-38 / cross-domain | Mutation timeout with unknown commit | Ambiguous; reconcile before authorized retry |
| B4-39 / cross-domain | Stale fenced worker or late ACK | Cannot advance newer attempt/revision |
| B4-40 / cross-domain | Authenticated inbound duplicate vs conflicting payload | Same hash no repeat effect; conflict quarantined |
| B4-41 / cross-domain | Backup restored with remote effects uncertain | Pause target; reconcile before resume |
| B4-42 / cross-domain | Non-JKN, FKTP, FKRTL applicability | Non-JKN no BPJS; applicable verified channels only |
| B4-43 / cross-domain | Two attempts for same logical delivery | Denominator and ACK count once per applicable exact item |
| B4-44 / cross-domain | Claim adjudicated but remittance absent | Not settled; no patient debt inference |
| B4-45 / cross-domain | Operational survey/quality metric | No automatic FHIR Observation or BPJS disclosure |
| B4-46 / cross-domain | Unauthorized export or formula injection | Deny scope or escape unsafe cell; evidence audit |

## 6. Handoff and release gates

FE: distinct escalation, notice attempt/receipt, confidentiality classification, PPI finding/CAPA, survey mode, permission, technical delivery and financial outcome; no raw payload or contact exposure. BE: tenant and purpose enforcement on write/read/export, immutable revisions, recheck permission at actual contact, independent CAPA verification, stable logical delivery and exact revision. 46 new design fixtures NOT RUN, not cumulative distinct tests. C5-B1 to B4 design dependency pass covers CL-04–20; C5-A CL-01 and CL-02/03 remain subject to approval per prior checkpoints. All CL and CC blockers remain OPEN; no owner signoff, exact schema, physical staging/event, official provider/FHIR/EP verification or UAT. Next C5-C exact physical/source/target mapping BX-01–08/JKN-01–10, then C5-D release gates; Wave D only reviewed decisions. No OpenAPI/Postman/DDL/runtime/main changes, no merge.
