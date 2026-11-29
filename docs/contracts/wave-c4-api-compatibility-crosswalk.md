# Wave C4 — API compatibility crosswalk, increment 1

Status: REVIEW, documentation only. Compared actual PR #1 head `6b42c999392d7df976e622a3ae7997dfe3779c97` to BPJS PR #2 source `4ab6ec3e7514a4df4d2abf29c259dfc5387e073b` and latest S01 scope baseline (29 Nov). Main contains only README; neither draft is a deployed or approved contract. Doc40's historical 32 operations/46 schemas and 437 text candidates are separate inventories, not the GitHub sprint file. GitHub sprint-01.json actually contains 12 operations and 19 schemas. 7 extension catalogs: mastering 69, patient 25, visit 28, assessment 33, clinical 43, pharmacy 25, referral 42. Combined 277 records, 268 unique normalized method/path pairs and 268 unique operationIds; 9 exact reuse entries (7 mastering, 2 patient), zero distinct route collisions or operationId-to-multiple-route collisions in this catalog scan. Path parameter names normalized to {}; no full schema lint or executable compatibility test claimed. Reuse references outside operations arrays excluded.

## S01 latest scope vs actual drafts

All paths relative to /api/v1. Five present in sprint file, seven in mastering extension only, four absent from scanned catalogs. Preserve existing operationId when present. New paths below originate from S01 plan, not invented provider endpoints; operationIds unassigned where absent.

| S01 operation | Existing contract | Disposition for owner review |
|---|---|---|
| POST /auth/login | absent | add candidate; username/password, Set-Cookie + userId/CSRF; login CSRF protection and rate limit |
| GET /auth/me | absent | add candidate; user/context/permissions/CSRF, no PHI leakage |
| GET /me/contexts | holistikListContexts, sprint | keep path/id; current Context assignmentId/organizationId/unitId?/roleCode vs requested organizationName/role; explicit projection decision |
| POST /session/context | holistikSwitchContext, sprint | BREAKING candidate: current ContextSession requires accessToken/context; pilot cookie rotation + organizationId/csrfToken/permissions; no dual bearer; explicit revised draft and consumer migration |
| POST /auth/logout | absent | add candidate; 204 revoke and clear cookie, CSRF |
| GET /organizations/current | holistikGetOrganization, sprint | current Organization lacks code/version; closed schema; revise projection explicitly |
| PATCH /organizations/current | holistikPatchOrganization, mastering | narrow to timezone only; current allows name/legalName/registrationCode/address; no legal mutation in S01; separate approved revision workflow |
| GET /locations | holistikListLocations, mastering | reuse; validate full row, cursor/filter/scope |
| POST /locations | holistikCreateLocation, mastering | reuse; exact physicalType enum/hierarchy, immutable code, draft status |
| PATCH /locations/{id} | holistikPatchLocation, mastering | reuse; activation/inactivation policy, If-Match 412/428 and hierarchy |
| GET /service-units | holistikListUnits, sprint | current Unit id/code/name/status only; full S01 unit DTO needs explicit reviewed projection |
| POST /service-units | holistikCreateUnit, mastering | reuse; outpatient only, draft, scoped active location, immutable code |
| PATCH /service-units/{id} | holistikPatchUnit, mastering | reuse but draft-only, status not writable in S01, no activation |
| GET /practitioners | holistikListPractitioners, sprint | current Practitioner id/fullName/status only; profession/specialty/version projection delta |
| POST /practitioners | holistikCreatePractitioner, mastering | reuse; synthetic profession enum, nullable specialty only if explicitly allowed, server draft |
| PATCH /practitioners/{id} | absent | add candidate from S01 plan; draft only, If-Match, no credentials or activation |

Seven older sprint operations outside latest S01 scope: holistikListServiceCatalog, holistikListPayers, searchPatients, createPatient, createRegistration, holistikGetEncounter, holistikListQueueTickets. Keep documented paths and IDs, defer implementation/demos to assigned later slices; don't delete from draft history. Note S01 P01 organization is not historical P01 patient.

## Compatibility blockers and decisions

- CC-01 P0 IAM: both GitHub OpenAPI drafts use bearerAuth globally. S01 cookie+CSRF decision (Wave C4 auth) requires explicit revised draft security model, not just replacing a prose header. Update affected operations, examples, clients and collection together after SA/security review; no token returned in browser context response. No automatic auth fallback.
- CC-02 P0 master: strict additionalProperties:false means extra fields break strict validators. Explicit S01 DTO projection/version, no silent additive response changes. Preserve legacy draft snapshot; use a reviewed revised prerelease, migrate all draft consumers before implementation. For approved/deployed clients, additive compatibility review or separate version required. Separate policy/profile approval from timezone update.
- CC-03 P0 patient: Doc40 historical PatientCreateRequest uses name/gender/birthDate?/estimatedAge?/identifiers?/contacts?; GitHub PatientCreate requires fullName,birthPrecision,birthEstimated,gender,demographicSource. Patient search Doc40 array vs GitHub data/meta envelope. No alias accepted silently or guessed DOB; defer S02, select canonical DTO then migrate examples/consumers.
- CC-04 P0 registration: Doc40 historical patientId/unitId/serviceType/payer/appointmentId? vs GitHub RegistrationCreate required patientId/unitId/serviceId/visitType/payerId/identityCheckMethod, optional plannedPractitionerId. GitHub visitType outpatient and payerId description self_pay. Never force JKN into self_pay or make serviceType alias. S03 reconcile appointment, actual arrival, coverage and authorization, five-record transaction. Existing holistikRequestEligibility and holistikGetEligibility are draft visit owners; unknown/ambiguous distinct. External provider verification/SEP not an alternate registration writer.
- CC-05 P0 response/error/version: retain GitHub data/meta.traceId and error code/message/field_errors/trace_id as candidate S01 baseline; Doc40 alternative Problem shape remains separate. PATCH If-Match 412/428, business conflict 409, compare expectedVersion only after explicit mapping. Cursor default20/range1–100 candidate, opaque/filter/context scoped. Idempotency-Key 24h S01 candidate, org/actor/operation/key scope, canonical hash, authorized same-key replay; semantic business key independent. In-flight and TTL behavior remains open.
- CC-06 P0 BPJS capability: reuse payer-contract, patient payer identifier, mapping, schedule, eligibility, referral, delivery owners where semantics match; facility type never determines active JKN. BX-01–08 and JKN-01–10 remain logical candidates. Authorization/SEP, funding/capitation, reimbursement/coding, remittance, inbound gateway and CE-247 delivery may need missing owners, no new provider path or route minted here. Billing/enterprise not represented as separate catalogs at this ref; absence from scan not proof absence in Doc40.
- CC-07 P0 release: pin owner route, method, id, exact schema/request/response and permission before changing OpenAPI/Postman; review both PRs together. No merge, implementation or approval implied. CI contract lint, old/new fixtures, duplicate route/id checks, negative auth, strict DTOs, stable queue/claim effects, official provider/EP verification and owner signoff remain gates.

## 181 C3 dispositions — lexical ownership crosswalk

181 unique original IDs checked against 268 catalog IDs: 80 have at least one exact reference; 1 explicitly reject a named owner; 100 have no exact catalog reference in the source API/owner clause. This is lexical presence only, not full semantic ownership or DTO compatibility; a found reference may be partial, inappropriate, or deferred. NO_REFERENCE_FOUND includes descriptive clauses without operationId and operations missing from this catalog; inspect Doc40/41 before assigning. All original G/R and REVIEW status preserved. No inferred owner or new route; no acceptance executed.

### 01-mastering-registration

| Field | Original | Lexical check | Referenced catalog operation(s) |
|---|---|---|---|
| A01.02 | G | REFERENCE_FOUND | holistikPatchOrganization (PATCH /organizations/current); holistikApproveProfile (POST /organizations/current/profile-versions/{id}/approve) |
| A01.03 | R | REFERENCE_FOUND | holistikGetOrganization (GET /organizations/current) |
| A01.05 | G | REFERENCE_FOUND | holistikPatchOrganization (PATCH /organizations/current); holistikApproveProfile (POST /organizations/current/profile-versions/{id}/approve) |
| A01.07 | R | REFERENCE_FOUND | holistikPatchOrganization (PATCH /organizations/current) |
| A01.08 | G | REFERENCE_FOUND | holistikPatchOrganization (PATCH /organizations/current) |
| A01.09 | G | REFERENCE_FOUND | holistikPatchOrganization (PATCH /organizations/current) |
| A01.10 | G | REFERENCE_FOUND | holistikPatchOrganization (PATCH /organizations/current) |
| A01.11 | G | REFERENCE_FOUND | holistikPatchOrganization (PATCH /organizations/current) |
| A01.15 | G | REFERENCE_FOUND | holistikPatchOrganization (PATCH /organizations/current); holistikApproveProfile (POST /organizations/current/profile-versions/{id}/approve) |
| A02.10 | G | REFERENCE_FOUND | holistikCreateSchedule (POST /practitioner-schedules); holistikCreateUnit (POST /service-units) |
| A03.01 | G | REFERENCE_FOUND | holistikCreateUser (POST /users) |
| A03.03 | G | REFERENCE_FOUND | holistikCreateUser (POST /users) |
| A03.04 | G | REFERENCE_FOUND | holistikCreateUser (POST /users) |
| A03.05 | G | REFERENCE_FOUND | holistikCreateUser (POST /users); holistikAssignRole (POST /role-assignments) |
| A03.07 | G | REFERENCE_FOUND | holistikCreateUser (POST /users) |
| A03.08 | G | NOT_OWNER | holistikRevokeRole (POST /role-assignments/{id}/revoke) |
| A06.07 | G | REFERENCE_FOUND | holistikCreateService (POST /service-catalog); holistikPatchService (PATCH /service-catalog/{id}) |
| A06.08 | G | REFERENCE_FOUND | holistikCreateService (POST /service-catalog); holistikPatchService (PATCH /service-catalog/{id}) |
| A06.09 | G | REFERENCE_FOUND | holistikCreateService (POST /service-catalog); holistikPatchService (PATCH /service-catalog/{id}) |
| A07.03 | R | REFERENCE_FOUND | holistikSearchConcepts (GET /terminology/concepts) |
| A08.03 | R | REFERENCE_FOUND | holistikVerifyReferralPartner (POST /referral-partners/{id}/verify) |
| A09.12 | G | NO_REFERENCE_FOUND | — |
| A10.03 | G | NO_REFERENCE_FOUND | — |
| A10.08 | G | NO_REFERENCE_FOUND | — |
| A10.11 | G | NO_REFERENCE_FOUND | — |
| A10.12 | G | NO_REFERENCE_FOUND | — |
| B01.05 | G | REFERENCE_FOUND | holistikSecureSearchPatients (POST /patients/search) |
| B01.06 | R | REFERENCE_FOUND | searchPatients (GET /patients); holistikSecureSearchPatients (POST /patients/search) |
| B01.07 | G | REFERENCE_FOUND | createRegistration (POST /registrations) |
| B02.07 | R | REFERENCE_FOUND | createPatient (POST /patients); holistikCorrectPatientDemographics (PATCH /patients/{id}) |
| B02.08 | R | REFERENCE_FOUND | createPatient (POST /patients); holistikCorrectPatientDemographics (PATCH /patients/{id}) |
| B02.09 | R | REFERENCE_FOUND | createPatient (POST /patients); holistikCreatePatientContact (POST /patients/{id}/contacts) |
| B02.11 | R | REFERENCE_FOUND | createPatient (POST /patients); holistikCreatePatientContact (POST /patients/{id}/contacts) |
| B02.12 | R | REFERENCE_FOUND | holistikGetPatient (GET /patients/{id}) |
| B03.04 | G | REFERENCE_FOUND | holistikCorrectPatientDemographics (PATCH /patients/{id}); holistikApplyPatientAlias (POST /patient-match-reviews/{id}/apply) |
| B03.08 | G | REFERENCE_FOUND | holistikRequestPatientMatchReview (POST /patient-match-reviews) |
| B04.05 | G | REFERENCE_FOUND | holistikCreatePatientContact (POST /patients/{id}/contacts); holistikUpdatePatientContact (PATCH /patients/{id}/contacts/{contactId}) |
| B04.09 | R | REFERENCE_FOUND | holistikListGuardians (GET /patients/{id}/guardians); holistikVerifyGuardian (POST /patients/{id}/guardians/{guardianId}/verify) |
| B05.05 | R | REFERENCE_FOUND | holistikGetAppointment (GET /appointments/{id}) |
| B06.07 | G | REFERENCE_FOUND | createRegistration (POST /registrations) |
| B06.08 | R | REFERENCE_FOUND | holistikGetRegistration (GET /registrations/{id}) |
| B07.02 | G | REFERENCE_FOUND | holistikRecordInitialScreening (POST /registrations/{id}/initial-screenings) |
| B07.05 | G | REFERENCE_FOUND | holistikRecordInitialScreening (POST /registrations/{id}/initial-screenings) |
| B07.07 | G | REFERENCE_FOUND | holistikRecordInitialScreening (POST /registrations/{id}/initial-screenings) |
| B07.08 | G | REFERENCE_FOUND | holistikRecordInitialScreening (POST /registrations/{id}/initial-screenings) |
| B08.01 | R | REFERENCE_FOUND | holistikListQueueTickets (GET /queue-tickets) |
| B08.04 | R | REFERENCE_FOUND | holistikListQueueTickets (GET /queue-tickets); holistikCallQueue (POST /queue-tickets/{id}/call) |
| B09.02 | R | REFERENCE_FOUND | holistikGetCoverage (GET /registrations/{id}/coverage) |
| B10.01 | G | REFERENCE_FOUND | holistikRecordRightsCommunication (POST /registrations/{id}/rights-communications) |
| B10.08 | G | REFERENCE_FOUND | holistikRecordRightsCommunication (POST /registrations/{id}/rights-communications) |
| B12.03 | G | REFERENCE_FOUND | holistikRequestRegistrationCorrection (POST /registrations/{id}/corrections) |

### 02-clinical

| Field | Original | Lexical check | Referenced catalog operation(s) |
|---|---|---|---|
| C01.05 | G | REFERENCE_FOUND | saveNursingAssessment (POST /nursing/assessments) |
| C01.06 | G | REFERENCE_FOUND | saveNursingAssessment (POST /nursing/assessments) |
| C01.07 | G | REFERENCE_FOUND | saveNursingAssessment (POST /nursing/assessments) |
| C01.08 | G | REFERENCE_FOUND | saveNursingAssessment (POST /nursing/assessments) |
| C01.09 | G | REFERENCE_FOUND | saveNursingAssessment (POST /nursing/assessments) |
| C01.13 | G | REFERENCE_FOUND | saveNursingAssessment (POST /nursing/assessments) |
| C01.14 | R | REFERENCE_FOUND | holistikCreateScreeningFollowup (POST /clinical/screenings/{id}/followups) |
| C04.12 | G | REFERENCE_FOUND | holistikRecordMedicationHistory (POST /patients/{id}/medication-history) |
| C04.13 | G | NO_REFERENCE_FOUND | — |
| C05.09 | G | REFERENCE_FOUND | holistikCreateHistoryEntry (POST /patients/{id}/history) |
| C06.05 | G | REFERENCE_FOUND | createClinicalNote (POST /clinical/notes) |
| C06.06 | G | REFERENCE_FOUND | createClinicalNote (POST /clinical/notes) |
| C06.07 | G | REFERENCE_FOUND | createClinicalNote (POST /clinical/notes) |
| C06.10 | G | REFERENCE_FOUND | createClinicalNote (POST /clinical/notes) |
| C06.11 | G | REFERENCE_FOUND | createClinicalNote (POST /clinical/notes) |
| C08.07 | G | REFERENCE_FOUND | recordDiagnosis (POST /clinical/diagnoses) |
| C10.08 | G | NO_REFERENCE_FOUND | — |
| C10.09 | G | NO_REFERENCE_FOUND | — |
| C11.10 | R | REFERENCE_FOUND | holistikListProcedures (GET /encounters/{id}/procedures) |
| C12.12 | R | REFERENCE_FOUND | holistikListProcedures (GET /encounters/{id}/procedures) |
| C14.06 | G | REFERENCE_FOUND | createConsentActionProposed (POST /consents/actions) |
| C14.07 | G | NO_REFERENCE_FOUND | — |
| C14.08 | G | NO_REFERENCE_FOUND | — |
| C14.09 | G | NO_REFERENCE_FOUND | — |
| C15.07 | G | NO_REFERENCE_FOUND | — |
| C15.12 | R | REFERENCE_FOUND | holistikUpdateEscalation (POST /clinical/escalations/{id}/transitions) |
| C16.02 | G | NO_REFERENCE_FOUND | — |
| C16.08 | G | NO_REFERENCE_FOUND | — |
| C16.10 | G | NO_REFERENCE_FOUND | — |
| C17.05 | R | REFERENCE_FOUND | createCarePlan (POST /clinical/care-plans) |
| C17.06 | G | REFERENCE_FOUND | holistikRecordCounseling (POST /encounters/{id}/counseling) |
| C17.08 | G | NO_REFERENCE_FOUND | — |
| C20.02 | R | REFERENCE_FOUND | holistikCreateMedicalCertificate (POST /encounters/{id}/certificates) |
| C20.11 | G | NO_REFERENCE_FOUND | — |
| C21.08 | R | REFERENCE_FOUND | holistikCreateClinicalSummary (POST /encounters/{id}/summaries) |
| C22.02 | G | NO_REFERENCE_FOUND | — |
| C22.04 | G | NO_REFERENCE_FOUND | — |
| C22.05 | G | NO_REFERENCE_FOUND | — |
| C22.08 | G | NO_REFERENCE_FOUND | — |
| C22.10 | G | NO_REFERENCE_FOUND | — |
| C23.06 | R | REFERENCE_FOUND | signClinicalNote (POST /clinical/notes/{id}/sign) |
| C24.03 | G | NO_REFERENCE_FOUND | — |
| C24.06 | G | NO_REFERENCE_FOUND | — |
| C26.14 | R | NO_REFERENCE_FOUND | — |
| C26.15 | R | NO_REFERENCE_FOUND | — |

### 03-pharmacy-inventory

| Field | Original | Lexical check | Referenced catalog operation(s) |
|---|---|---|---|
| D01.04 | R | REFERENCE_FOUND | holistikCreateDrugProduct (POST /drug-products) |
| D01.06 | R | REFERENCE_FOUND | holistikListDrugProducts (GET /drug-products) |
| D01.08 | R | REFERENCE_FOUND | holistikListDrugProducts (GET /drug-products) |
| D01.10 | G | REFERENCE_FOUND | holistikCreateDrugProduct (POST /drug-products) |
| D02.01 | G | REFERENCE_FOUND | holistikCreateFormulary (POST /formularies) |
| D02.09 | G | NO_REFERENCE_FOUND | — |
| D04.01 | R | NO_REFERENCE_FOUND | — |
| D04.02 | R | NO_REFERENCE_FOUND | — |
| D04.03 | R | NO_REFERENCE_FOUND | — |
| D04.07 | R | NO_REFERENCE_FOUND | — |
| D06.02 | G | NO_REFERENCE_FOUND | — |
| D07.10 | G | NO_REFERENCE_FOUND | — |
| D10.01 | R | REFERENCE_FOUND | holistikListMedicationAlerts (GET /pharmacy/prescriptions/{id}/alerts) |
| D10.03 | G | NO_REFERENCE_FOUND | — |
| D12.05 | G | REFERENCE_FOUND | prepareRx (POST /pharmacy/prescriptions/{id}/preparations) |
| D12.06 | R | REFERENCE_FOUND | holistikGetDispenseLabel (GET /pharmacy/preparations/{id}/label) |
| D12.09 | G | NO_REFERENCE_FOUND | — |
| D13.01 | R | REFERENCE_FOUND | holistikCreateCompoundBatch (POST /pharmacy/preparations/{id}/compound-batches) |
| D13.04 | G | NO_REFERENCE_FOUND | — |
| D14.09 | G | NO_REFERENCE_FOUND | — |
| D14.11 | G | NO_REFERENCE_FOUND | — |
| D15.09 | R | NO_REFERENCE_FOUND | — |
| D15.10 | G | NO_REFERENCE_FOUND | — |
| D16.02 | G | NO_REFERENCE_FOUND | — |
| D17.08 | G | NO_REFERENCE_FOUND | — |
| D18.02 | G | NO_REFERENCE_FOUND | — |
| D19.01 | R | NO_REFERENCE_FOUND | — |
| D20.02 | G | NO_REFERENCE_FOUND | — |
| D20.08 | G | NO_REFERENCE_FOUND | — |

### 04-billing-financing

| Field | Original | Lexical check | Referenced catalog operation(s) |
|---|---|---|---|
| E01.01 | G | REFERENCE_FOUND | holistikCreateTariff (POST /tariff-versions) |
| E01.10 | R | REFERENCE_FOUND | holistikListTariffs (GET /tariff-versions) |
| E02.08 | R | NO_REFERENCE_FOUND | — |
| E03.05 | G | NO_REFERENCE_FOUND | — |
| E03.06 | G | NO_REFERENCE_FOUND | — |
| E03.08 | R | NO_REFERENCE_FOUND | — |
| E04.07 | G | NO_REFERENCE_FOUND | — |
| E04.08 | R | NO_REFERENCE_FOUND | — |
| E05.03 | G | NO_REFERENCE_FOUND | — |
| E05.04 | G | NO_REFERENCE_FOUND | — |
| E06.10 | R | NO_REFERENCE_FOUND | — |
| E08.06 | R | NO_REFERENCE_FOUND | — |
| E08.09 | R | NO_REFERENCE_FOUND | — |
| E08.10 | G | NO_REFERENCE_FOUND | — |
| E09.02 | R | NO_REFERENCE_FOUND | — |
| E09.06 | G | NO_REFERENCE_FOUND | — |
| E10.02 | G | NO_REFERENCE_FOUND | — |
| E10.10 | R | NO_REFERENCE_FOUND | — |

### 05-enterprise-integration

| Field | Original | Lexical check | Referenced catalog operation(s) |
|---|---|---|---|
| F01.01 | G | NO_REFERENCE_FOUND | — |
| F01.02 | G | NO_REFERENCE_FOUND | — |
| F01.03 | G | NO_REFERENCE_FOUND | — |
| F01.04 | G | NO_REFERENCE_FOUND | — |
| F01.06 | G | NO_REFERENCE_FOUND | — |
| F01.07 | G | NO_REFERENCE_FOUND | — |
| F01.12 | G | NO_REFERENCE_FOUND | — |
| F02.08 | G | NO_REFERENCE_FOUND | — |
| F02.11 | G | NO_REFERENCE_FOUND | — |
| F03.01 | R | NO_REFERENCE_FOUND | — |
| F04.02 | G | NO_REFERENCE_FOUND | — |
| F04.03 | G | NO_REFERENCE_FOUND | — |
| F05.07 | G | NO_REFERENCE_FOUND | — |
| F06.01 | R | NO_REFERENCE_FOUND | — |
| F06.03 | G | NO_REFERENCE_FOUND | — |
| F06.08 | R | NO_REFERENCE_FOUND | — |
| F07.08 | G | NO_REFERENCE_FOUND | — |
| F07.09 | G | NO_REFERENCE_FOUND | — |
| F07.12 | G | NO_REFERENCE_FOUND | — |
| F08.02 | G | NO_REFERENCE_FOUND | — |
| F08.05 | G | NO_REFERENCE_FOUND | — |
| F08.10 | G | NO_REFERENCE_FOUND | — |
| F08.11 | G | NO_REFERENCE_FOUND | — |
| F09.01 | R | NO_REFERENCE_FOUND | — |
| F09.09 | G | NO_REFERENCE_FOUND | — |
| F10.04 | G | NO_REFERENCE_FOUND | — |
| F11.02 | R | NO_REFERENCE_FOUND | — |
| F11.11 | G | NO_REFERENCE_FOUND | — |
| F12.04 | G | NO_REFERENCE_FOUND | — |
| F12.11 | G | NO_REFERENCE_FOUND | — |
| F12.13 | G | NO_REFERENCE_FOUND | — |
| F13.02 | G | NO_REFERENCE_FOUND | — |
| F14.01 | R | NO_REFERENCE_FOUND | — |
| F14.03 | R | NO_REFERENCE_FOUND | — |
| F15.02 | R | NO_REFERENCE_FOUND | — |
| F15.06 | R | NO_REFERENCE_FOUND | — |
| F15.08 | R | NO_REFERENCE_FOUND | — |
| F15.10 | R | NO_REFERENCE_FOUND | — |

## Next increment
Review semantic owner and DTO contracts per field, starting missing/explicit-not-owner items and exact S01 route/schema changes; distinguish catalog-only candidates from actual machine-readable extension coverage; resolve BX/JKN ownership and versioned migration, then Wave D. All CC-01–07 OPEN.
