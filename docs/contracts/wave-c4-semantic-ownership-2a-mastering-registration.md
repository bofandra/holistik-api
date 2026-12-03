# Wave C4 increment 2A — semantic ownership and Sprint 01 DTO delta

Status REVIEW, 29 November 2026. Internal design only, no live API, no approved schema change. References: PR #1 head 6b42c999392d7df976e622a3ae7997dfe3779c97 (sprint/mastering/patient/visit OpenAPI and catalogs), C3-01 51 field dispositions, latest Sprint 1 plan, C4 auth and compatibility crosswalk. Main unchanged. All source G/R classifications retained.

## 1. Semantic ownership: 51 fields, grouped by one command authority

The matrix covers every C3-01 field exactly once. A named owner is a design recommendation, not proof of compatible DTO or an implemented route. Existing catalog operation IDs preserved. D = candidate DTO/projection delta; R = reuse owner with explicit guard; X = owner exists only in technical text catalog, not PR1 machine-readable catalog; N = missing lifecycle command (no ID assigned). Every row remains REVIEW.

| Stable field IDs | Authority / disposition | Exact schema or validation delta | Synthetic acceptance (NOT RUN) |
|---|---|---|---|
| A01.02 A01.05 A01.15 | D — profile draft + holistikApproveProfile; holistikPatchOrganization only timezone in S01 | Current patch allows name, timezone, legalName, registrationCode, free address. Future typed draft fields operatorLegalName, facilityType, responsiblePractitionerId; approve exact version with reason; legal profile cannot mutate via S01 | clinic_utama alone does not enable FKRTL; wrong-org responsible practitioner rejected |
| A01.03 | D — holistikGetOrganization projection | Current Organization lacks code and version; immutable code, explicit new draft response | PATCH code denied |
| A01.07 A01.08 A01.09 A01.10 A01.11 | D — legal profile draft owner, not S01 timezone command | Typed addressLine, provinceCode, districtCityCode, subdistrictCode, villageCode, pinned region release and parent hierarchy; no silent aliases | district outside province rejected |
| A02.10 | R — holistikCreateSchedule / holistikListSchedules | capacity already required on schedule create; unit capacity derived, not a second writable field; slot locking | concurrent last slot one reservation |
| A03.01 A03.03 A03.04 A03.07 | D — IAM account provisioning/read; holistikCreateUser currently only username/authSubject | displayName/workEmail candidates, authMethods/activatedAt derived and not writable; no credential or account CRUD in S01 | spoofed auth method rejected, activation date server-derived |
| A03.05 | R — holistikAssignRole | practitionerId already conditional in role assignment; account creation must not duplicate linkage | wrong-org practitioner denied |
| A03.08 | N — IAM account lifecycle | holistikRevokeRole revokes assignment, not account. Candidate suspend/deactivate command requires reason, expected revision, permission, session invalidation, append-only CE-033 event; no route/operationId assigned | all sessions revoked without deleting signed history |
| A06.07 A06.08 A06.09 | D — holistikCreateService / holistikPatchService; holistikActivateService guards | existing requiresConsent/requiresPrivilege booleans; add versioned policy references and advisory standardDurationMinutes only in reviewed version | missing policy blocks activation; expired privilege denied |
| A07.03 | R — holistikSearchConcepts | display read-only, exact code/system/release, no terminology rewrite | same code different release distinct |
| A08.03 | D — holistikVerifyReferralPartner + CE-241/242 | verified external reference projection; not arbitrary input on partner master | mismatch environment denied |
| A09.12 | X — holistikRegisterAsset POST /operations/assets; holistikListAssets GET /operations/assets (Doc40 candidate text) | CE-225 and shared evidence file owner; document link fileId/type/sourceRevision, private scanned file, immutable evidence; no new endpoint yet | cross-tenant attachment rejected |
| A10.03 A10.08 A10.12 | X — holistikCreatePolicyVersion POST /quality/policies/{id}/versions (Doc40 candidate text) | CE-216 versionLabel vs revisionNo, reviewDueDate vs timestamp requires explicit migration, supersedesVersionId same policy and no cycle | duplicate version/foreign predecessor rejected |
| A10.11 | X — holistikApprovePolicyVersion POST /quality/policies/{id}/versions/{versionNo}/approve (Doc40 candidate text, verify YAML) | approvedAt server event, no client timestamp; exact approved revision | replay preserves event |
| B01.05 | D — holistikSecureSearchPatients | existing identifierType/identifierValue/name/birthDate/gender/purpose; no phone field. Add approved PHONE identifier mode or typed phone request in revised protected schema, never query URL; do not implement both without policy | masked result, purpose and rate limit |
| B01.06 | D — searchPatients / holistikSecureSearchPatients | strict existing response differs from Doc40 historical raw array; matchReasons/reviewRequired candidate versioned projection | ambiguity never auto-select |
| B01.07 | R — createRegistration | patientId required; re-resolve canonical identity under lock; review token only in approved revised DTO | stale merged patient held |
| B02.07 B02.08 | D — createPatient initial addresses; patient-address correction owner unresolved | PR1 PatientCreate already has addresses (unlike historical Doc40); correction PATCH has no addresses property. Reuse address aggregate; review typed region hierarchy, no implicit address mutation via demographics; no new ID asserted | partial address policy explicit, historical address retained |
| B02.09 B02.11 | R — holistikCreatePatientContact; createPatient initial nested contacts | existing contactRole/channelType/value required; relationshipCode/contactName optional; validate family role, no guardian authority inferred | family contact cannot consent solely by relation |
| B02.12 | D — holistikGetPatient read | local identityStatus separate externalResolutionStatus; server-derived, masked | IHS unresolved not same as invalid local patient |
| B03.04 | R — holistikCorrectPatientDemographics / holistikApplyPatientAlias | dispatch UI changeKind to distinct existing commands; reason required, alias approval and locks | correction does not merge |
| B03.08 | R — holistikRequestPatientMatchReview + immutable audit owner | review reason/evidence, no mutable audit record | reject client actor/time |
| B04.05 | D — holistikCreatePatientContact / holistikUpdatePatientContact | existing contact DTO lacks addressLine; only add if lawful purpose, retention, encryption approved; not copied from patient | unauthorized read denied |
| B04.09 | R — holistikListGuardians / holistikVerifyGuardian | guardian authority verification independent contact verification | expired guardian denied |
| B05.05 | R — holistikGetAppointment | lifecycle read; existing reschedule/cancel/no-show owners | atomic slot release |
| B06.07 | D — createRegistration + BX-02 authorization | incomingReferralRef candidate in revised registration contract, only approved reference + revision or exception; SEP generated separately, not registration status | missing ref holds authorization not urgent care |
| B06.08 | R — holistikGetRegistration | projection from registration not Encounter/queue/delivery | ACK cannot change registration status |
| B07.02 B07.05 B07.07 B07.08 | D — holistikRecordInitialScreening | current fields protocolVersionId, complaintText, redFlagPresent, specialNeeds, disposition, escalationOwnerId, assessedAt. Candidate requestedService XOR typed/text, assessedCapability, dispositionReason, escalationDestination; actual referral separate | UNKNOWN not available; redirect reason required |
| B08.01 B08.04 | R — holistikListQueueTickets / holistikCallQueue | derived encounter/unitVisit links, controlled milestones call/delay/recall/no-show | recall preserves firstCalledAt |
| B09.02 | D — holistikGetCoverage | verified payer projection id/displayName; financial contact separate restricted scope | unknown not self-pay |
| B10.01 B10.08 | D — holistikRecordRightsCommunication | current templateVersionId/recipientType/guardianId/channel/languageCode/accommodation/communicatedAt/comprehensionStatus. Derive informationTypeCode; comprehensionNote conditional, no consent inference | not understood requires approved followup |
| B12.03 | D — holistikRequestRegistrationCorrection | existing action/reason/patch; typed correctionType and allowlisted patch only in revised contract, approval + apply recheck; no patient swap | stale approval denied, no silent claim reversal |

Five prior missing lexical refs are grounded in Doc40 text candidates (A09.12, A10.03/08/11/12), not present in PR1 catalog. One explicit non-owner A03.08 remains a candidate missing lifecycle command. Other 45 fields have recommended semantic owners; several require DTO changes, and B02.07/08 correction ownership remains partially unresolved. No field class or route silently replaced.

## 2. Exact proposed Sprint 01 contract delta (16 operations)

Preserve current draft snapshot; revise prerelease only after SA/FE/BE/security review. Relative base /api/v1. Common success envelope {data,meta:{traceId,nextCursor?}} except 204; safe legacy error {code,message,field_errors:[{field,code}],trace_id}. No PHI or secrets. For browser unsafe requests require exact Origin and session-bound CSRF (login pre-auth protection). Cookie host-only HttpOnly Secure SameSite=Lax or stricter; no bearer fallback, no accessToken in browser response. Candidate CSRF header X-CSRF-Token and cookie name not frozen. If-Match strong ETag proposed quoted integer version, missing 428, stale 412, state conflict 409, validation 422. Create master Idempotency-Key 24h candidate, scope org/actor/operation/key + canonical hash; same key same body replay, changed body 409; authorize before replay. Cursor opaque default20/range1–100; context/filter changes invalidate cursor.

| Method path | Existing ID | Proposed request and response | Scope / guard |
|---|---|---|---|
| POST /auth/login | unassigned | {username,password}; 200 data {userId,csrfToken}, Set-Cookie | preauth CSRF/rate limit; 401 invalid, 429 throttled; rotate session |
| GET /auth/me | unassigned | 200 data {user:{userId,username},context:Context or null,permissions:string[],csrfToken} | no context is valid pre-selection, no master access |
| GET /me/contexts | holistikListContexts | 200 data array {assignmentId,organizationId,organizationName,roleCode,unitId?}; roleCode chosen candidate instead of plan shorthand role | effective verified assignment only |
| POST /session/context | holistikSwitchContext | {assignmentId}; 200 data {organizationId,csrfToken,permissions}, rotated cookie | breaking draft delta: remove required accessToken/context from ContextSession; old CSRF/context invalid |
| POST /auth/logout | unassigned | no body, 204 no envelope, clear cookie | revoke session, CSRF; 401/403 per approved policy |
| GET /organizations/current | holistikGetOrganization | data {id,code,name,timezone,status,version}; ETag | add code/version to strict current response |
| PATCH /organizations/current | holistikPatchOrganization | {timezone} only, 200 same view+ETag | reject legal fields/name/code/status, IANA timezone |
| GET /locations | holistikListLocations | filters search,parentId,status,cursor,limit; data LocationView[] | current view already has 8 fields, keep full scoped row |
| POST /locations | holistikCreateLocation | {code,name,physicalType,parentLocationId?,addressLine?}; 201 LocationView draft | physicalType building/floor/room; code immutable, unique, parent rules |
| PATCH /locations/{id} | holistikPatchLocation | subset {name,physicalType,parentLocationId,addressLine,status}; 200 LocationView | no cycle/cross tenant; draft→active, active→inactive only no active child/unit; no reactivation |
| GET /service-units | holistikListUnits | data UnitView[] with filters/search/cursor as reviewed | existing sprint Unit lacks serviceType/locationId/parentUnitId/version; use existing mastering view explicitly |
| POST /service-units | holistikCreateUnit | {code,name,serviceType:outpatient,locationId?,parentUnitId?}; 201 UnitView draft | location active if present, scoped parent, immutable code |
| PATCH /service-units/{id} | holistikPatchUnit | subset {name,serviceType,locationId,parentUnitId}; 200 UnitView | draft only; remove status input from current extension for pilot |
| GET /practitioners | holistikListPractitioners | data PractitionerView[] | existing sprint Practitioner lacks professionCode/specialtyCode/version; reuse mastering view |
| POST /practitioners | holistikCreatePractitioner | {fullName,professionCode,specialtyCode?}; 201 PractitionerView draft | demo codes DEMO_DOCTOR/DEMO_NURSE only, specialty nullable if explicitly allowed |
| PATCH /practitioners/{id} | unassigned | subset {fullName,professionCode,specialtyCode}; 200 PractitionerView | draft only, no status/org/id, no credentials, no activation |

Views (candidate): LocationView = id,code,name,physicalType,parentLocationId?,addressLine?,status,version. UnitView = id,code,name,serviceType,locationId?,parentUnitId?,status,version. PractitionerView = id,fullName,professionCode,specialtyCode?,status,version. Nullable vs omitted must be defined in prerelease; candidate optional reference may use null for explicit clearing only when domain permits and schema says nullable; PATCH omitted means unchanged, not null. UUID local identity, version server integer; all closed objects. Scope all lookups and mutation before business action; safe 404 for hidden resource; no tenant field trusted. S01 facility type seeded distinct clinic_pratama/clinic_utama, JKN UNVERIFIED disabled; no external calls, no account CRUD, no clinical, patient, pharmacy or billing implementation. Existing older seven operations deferred, not deleted.

### Acceptance matrix — all NOT RUN

S01-D01 login fixation/foreign Origin; D02 session expiry/logout; D03 switch context stale CSRF/cached previous org; D04 viewer mutation and cross-org ID; D05 org timezone-only rejects legal name; D06 duplicate location code; D07 hierarchy cycle or invalid physicalType; D08 active child/unit prevents deactivate; D09 draft unit prevents clinical use and status PATCH; D10 practitioner demo enum and draft-only patch; D11 same name not duplicate identity; D12 missing/stale ETag; D13 same idempotency key replay and changed payload conflict; D14 transaction rollback; D15 cursor context/filter scope; D16 closed schema rejects protected/extra fields; D17 two tenant seeds re-run safely; D18 no BPJS request when disabled. No test results claimed.

## 3. BPJS downstream dependencies (design-level only)

- BX-01 / JKN-01: effective facility+contract+capability policy; existing holistikCreatePayerContract/holistikPublishPayerContract, profile approval and mapping activation reused; capability-specific command/DTO not yet frozen, S02 preparation and S16 approved activation.
- BX-02 / JKN-05: independent authorization lifecycle owner, not createRegistration/coverage or holistikRequestEligibility; S03 local applicability and ref, S16 verified SEP contract, exact remote identity CE-241/242 and delivery CE-247.
- BX-03 / JKN-04: PCare reference typed CE-241/242 rather than second visit owner; S03 registration/encounter, S16 verified PCare adapter.
- JKN-02: existing holistikRequestEligibility/holistikGetEligibility, CE-166/167; UNKNOWN distinct ineligible. JKN-03: booking and queue owner shared CE-047/053/054, inbound CE-253; no duplicate local ticket.
- BX-04–08 / JKN-06–09: separate reimbursement case/revision/adjudication/remittance/capitation and accounting authority; next billing review, no route IDs assigned here. JKN-10 reconciliation via CE-251/252, exact delivery revision CE-247; do not treat legacy retry-by-event as confirmed delivery-item authority.

Exit: verify machine-readable prerelease diff with schema lint and migration of Postman/Markdown/consumer fixtures, owner review of all 51 fields, independent legal profile/account/address ownership, and BX/JKN physical mapping. Next increment 2B clinical 45 fields, then pharmacy 29, billing 18, enterprise 38. No merge or coding.
