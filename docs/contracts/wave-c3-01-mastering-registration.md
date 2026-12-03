# Wave C3-01 — Mastering and registration contract reconciliation

Status: design review only; 35 gap + 16 review field dispositions; synthetic acceptance NOT RUN. Preserve baseline 32 operations and 46 schemas, no deployed endpoint or new OpenAPI schema implied. Internal field IDs are stable; source documents not included. No patient data, provider credentials or internal links.

## Compatibility and ownership

Sprint 1 cookie + CSRF; organization current GET id/code/name/timezone/status/version and PATCH timezone only. Legal profile changes, account lifecycle and service policy are roadmap candidates, not Sprint 1 scope. P01 GET /api/v1/patients retains PatientCandidate[]; P02 POST /api/v1/patients retains PatientCreateRequest {name,gender,birthDate?,estimatedAge?,identifiers?,contacts?} → PatientCreated; P03 POST /api/v1/registrations retains RegistrationCreateRequest {patientId,unitId,serviceType,payer,appointmentId?} → RegistrationCreated. Do not silently add fields to closed schemas, rename fields, change response wrappers or auth. Candidate DTOs require owner review and approved compatibility/versioning. Session-derived scope; safe error, no raw PHI; Idempotency-Key and independent logical business effect, compare existing expectedVersion and proposed If-Match explicitly. 202 means accepted, not remote success. One owner per action. No automatic self-pay or provider activation from facility type.

## Field-level recommendations

### A01.02 — Nama badan penyelenggara

Original API G | PROPOSED / OWNER REVIEW | holistikPatchOrganization / holistikApproveProfile | CE-002



DTO / ownership / validation: candidate draft profile /operatorLegalName: string max200 nullable; required at approval if distinct operator, trim nonblank. Legal profile revision and evidence, not S01 PATCH. org.manage/approve, If-Match and independent approval.



Acceptance (NOT RUN): Distinct operator missing blocks activation; S01 rejects extra field.



### A01.03 — Kode organisasi internal

Original API R | PROPOSED / OWNER REVIEW | holistikGetOrganization | CE-001



DTO / ownership / validation: existing S01 read /code string max50 immutable; bootstrap unique realm normalized, never write via PATCH. Candidate read projection only, not external ID.



Acceptance (NOT RUN): same code collision rejected at bootstrap; PATCH code rejected.



### A01.05 — Jenis klinik

Original API G | PROPOSED / OWNER REVIEW | holistikPatchOrganization / holistikApproveProfile | CE-002/003/162; BX-01



DTO / ownership / validation: candidate draft /facilityType enum clinic_pratama/clinic_utama subject approved taxonomy. Mandatory activation; license evidence; JKN level separate. No S01 expansion or implied FKTP/FKRTL.



Acceptance (NOT RUN): clinic_utama without verified contract remains JKN disabled.



### A01.07 — Alamat lengkap

Original API R | PROPOSED / OWNER REVIEW | holistikPatchOrganization | CE-002



DTO / ownership / validation: candidate typed /address/addressLine string nonblank at approval; existing address shape unspecified; replace only through reviewed versioned DTO. No address mutation S01.



Acceptance (NOT RUN): missing mandatory legal address blocks approval; old timezone-only still works.



### A01.08 — Provinsi

Original API G | PROPOSED / OWNER REVIEW | holistikPatchOrganization | CE-002/012/013



DTO / ownership / validation: candidate /address/provinceCode string with approved region release; preserve leading zero, validate effective reference.



Acceptance (NOT RUN): invalid province rejected.



### A01.09 — Kabupaten/Kota

Original API G | PROPOSED / OWNER REVIEW | holistikPatchOrganization | CE-002



DTO / ownership / validation: candidate /address/districtCityCode string; Doc41 districtCode alias kab/kota, choose unambiguous districtCityCode in candidate, no silent alias. validate parent province and release.



Acceptance (NOT RUN): district outside province rejected; conflicting aliases rejected.



### A01.10 — Kecamatan

Original API G | PROPOSED / OWNER REVIEW | holistikPatchOrganization | CE-002



DTO / ownership / validation: candidate /address/subdistrictCode string; UI district_code means kecamatan; validate parent districtCityCode, explicit migration map.



Acceptance (NOT RUN): kecamatan under wrong district rejected.



### A01.11 — Kelurahan/Desa

Original API G | PROPOSED / OWNER REVIEW | holistikPatchOrganization | CE-002



DTO / ownership / validation: candidate /address/villageCode string validated parent subdistrict and release; whole address atomic revision; no invented region.



Acceptance (NOT RUN): unknown code not auto-corrected.



### A01.15 — Penanggung jawab klinik

Original API G | PROPOSED / OWNER REVIEW | holistikPatchOrganization / holistikApproveProfile | CE-002/025/028/029



DTO / ownership / validation: candidate /responsiblePractitionerId UUID same org active licensed and effective privilege at approval; validate by server. No S01 change.



Acceptance (NOT RUN): inactive or wrong-org practitioner rejected.



### A02.10 — Kapasitas layanan

Original API G | PROPOSED / OWNER REVIEW | holistikCreateSchedule / holistikCreateUnit | CE-046/008



DTO / ownership / validation: derive read /capacity only scoped approved slot/schedule; existing schedule /capacity integer >=0; no writable /defaultCapacity in UnitView/create. Unknown if no schedule. capacity reservation server locked.



Acceptance (NOT RUN): unit create with defaultCapacity rejects; concurrent final slot one commit.



### A03.01 — Nama pengguna

Original API G | PROPOSED / OWNER REVIEW | holistikCreateUser | CE-024



DTO / ownership / validation: candidate roadmap /displayName string max150 nonblank on activation; not clinical legal name, no uniqueness. iam.manage, provisioning verified. no S01 CRUD.



Acceptance (NOT RUN): two users same display permitted, inactive draft incomplete allowed.



### A03.03 — Email dinas

Original API G | PROPOSED / OWNER REVIEW | holistikCreateUser | CE-024



DTO / ownership / validation: candidate /workEmail email optional by verified invitation; encrypted source, response masked /workEmailMasked and /emailVerifiedAt read-only; IdP verified only, changed address resets verification. No raw logs.



Acceptance (NOT RUN): unverified email not invitation proof.



### A03.04 — Metode autentikasi

Original API G | PROPOSED / OWNER REVIEW | holistikCreateUser | CE-024



DTO / ownership / validation: reuse existing /authSubject trusted provisioned reference; /authMethods read-only candidate list from verified IdP bindings; no authMethod/password/secret writable or auth change in S01.



Acceptance (NOT RUN): spoofed authMethod rejected; existing cookie+CSRF unchanged.



### A03.05 — Practitioner terkait

Original API G | PROPOSED / OWNER REVIEW | holistikCreateUser / holistikAssignRole | CE-024/025/027/029



DTO / ownership / validation: reuse existing assignment /practitionerId UUID conditional and effective org/unit role. No direct practitionerId on account create; candidate read selected assignment context.



Acceptance (NOT RUN): user with multiple assignments explicit context; cannot sign via arbitrary practitioner ID.



### A03.07 — Tanggal aktivasi

Original API G | PROPOSED / OWNER REVIEW | holistikCreateUser | CE-033



DTO / ownership / validation: candidate read-only /activatedAt date-time nullable derived first verified activation; activation event separate current status; not request field.



Acceptance (NOT RUN): reactivation preserves first timestamp; unknown legacy null.



### A03.08 — Alasan penonaktifan

Original API G | PROPOSED / OWNER REVIEW | holistikRevokeRole (NOT owner) | CE-033



DTO / ownership / validation: account lifecycle operation candidate needed, no existing confirmed operationId; suspend/deactivate typed command with reason string required, expected version, actor derived, idempotency; no proposed route promoted. iam permission/role approval pending; revoke assignment not account suspension.



Acceptance (NOT RUN): suspend without reason rejected; existing signed history retained.



### A06.07 — Persyaratan persetujuan

Original API G | PROPOSED / OWNER REVIEW | holistikCreateService / holistikPatchService | CE-010/015/216



DTO / ownership / validation: candidate /consentPolicyVersionId UUID conditional at activation; existing requiresConsent boolean consistency with approved policy, do not make independent authority. Draft may omit; applicable actual consent scoped.



Acceptance (NOT RUN): requiresConsent true with missing approved policy cannot activate.



### A06.08 — Durasi standar

Original API G | PROPOSED / OWNER REVIEW | holistikCreateService / holistikPatchService | CE-010/008/046



DTO / ownership / validation: candidate /standardDurationMinutes integer >0 nullable advisory; never actual duration; schedule pinned snapshot; S02 not S01.



Acceptance (NOT RUN): negative invalid, unscheduled null valid.



### A06.09 — Hak tindakan minimum

Original API G | PROPOSED / OWNER REVIEW | holistikCreateService / holistikPatchService | CE-010/029/216



DTO / ownership / validation: candidate /requiredPrivilegePolicyVersionId UUID conditional; existing requiresPrivilege validated derived; actor actual entitlement checked CE-029 as-of.



Acceptance (NOT RUN): expired privilege denied despite UI eligible.



### A07.03 — Nama tampilan

Original API R | PROPOSED / OWNER REVIEW | holistikSearchConcepts | CE-012/013



DTO / ownership / validation: candidate read item /display string max250 (verify source max), exact code/system/release/conceptId, page contract candidate; not editable query field. terminology.read.



Acceptance (NOT RUN): same code different release differentiated.



### A08.03 — Kode fasyankes

Original API R | PROPOSED / OWNER REVIEW | holistikVerifyReferralPartner | CE-241/242/019



DTO / ownership / validation: candidate verified reference response /verifiedReference {referenceId,revision,remoteType,namespace,maskedCode?}; server validates actual proof/target/env. No free editable external code, role referral.partner.approve.



Acceptance (NOT RUN): wrong environment or unrelated code rejected.



### A09.12 — Dokumen manual/sertifikat

Original API G | PROPOSED / OWNER REVIEW | holistikRegisterAsset / holistikListAssets | CE-225; EX-02/22



DTO / ownership / validation: candidate typed evidence association /documentLinks[] {fileId,documentType,sourceRevision}; if existing shared attach command sufficient reuse; otherwise new operation pending, no invented ID. Validate private file scan/hash, org/scope; no replace existing evidence. Distinct calibration/inspection.



Acceptance (NOT RUN): cross-org file denied; replay stable link.



### A10.03 — Versi

Original API G | PROPOSED / OWNER REVIEW | holistikCreatePolicyVersion | CE-216



DTO / ownership / validation: candidate /versionLabel string max30 nonblank publish; server revisionNo int, unique per doc, not ordering alias. Existing fileId/revisionNote preserved.



Acceptance (NOT RUN): duplicate version label rejected; revisionNo server.



### A10.08 — Tanggal evaluasi berikutnya

Original API G | PROPOSED / OWNER REVIEW | holistikCreatePolicyVersion | CE-216



DTO / ownership / validation: candidate /reviewDueDate date nullable, required for cyclic policy at publish; no midnight timestamp; due not automatic expiration.



Acceptance (NOT RUN): past due opens review, not deactivate.



### A10.11 — Tanggal persetujuan

Original API G | PROPOSED / OWNER REVIEW | holistikApprovePolicyVersion | CE-216



DTO / ownership / validation: candidate response /approvedAt date-time read-only from actual authorized approval event; no request field, approvedBy derived, exact version and evidence.



Acceptance (NOT RUN): approval replay same time, unauthorized denied.



### A10.12 — Dokumen pengganti

Original API G | PROPOSED / OWNER REVIEW | holistikCreatePolicyVersion | CE-216



DTO / ownership / validation: candidate /supersedesVersionId UUID nullable same doc/org earlier approved version; no cycles; effective interval publish lock.



Acceptance (NOT RUN): cross-doc predecessor rejected.



### B01.05 — Nomor telepon

Original API G | PROPOSED / OWNER REVIEW | holistikSecureSearchPatients | CE-038



DTO / ownership / validation: candidate protected POST /phone string in body only if approved purpose-bound token lookup; no query URL or plaintext log; rate limit, masked response, nonunique, no persistence of search parameter.



Acceptance (NOT RUN): unapproved purpose denied, multiple matches review.



### B01.06 — Kandidat identitas mirip

Original API R | PROPOSED / OWNER REVIEW | searchPatients / holistikSecureSearchPatients | CE-035/040



DTO / ownership / validation: baseline PatientCandidate[] unchanged {patientId,mrnMasked,fullNameMasked,birthDate?,possibleMatch?}; candidate secure response adds typed /matchReasons[] codes and /reviewRequired bool, score not writable/optional policy. Wrapper only new version.



Acceptance (NOT RUN): multiple probable match flag, no auto-select.



### B01.07 — Keputusan pemilihan pasien

Original API G | PROPOSED / OWNER REVIEW | createRegistration | CE-035/040/041/048



DTO / ownership / validation: reuse baseline /patientId UUID; server re-resolve canonical status/scope and ambiguity under lock; if approved review required, candidate typed review token in versioned DTO not baseline. No separate persisted selection.



Acceptance (NOT RUN): merged/stale ambiguous ID returns review conflict, no silent chart switch.



### B02.07 — Alamat lengkap

Original API R | PROPOSED / OWNER REVIEW | createPatient / holistikCorrectPatientDemographics | CE-037/044



DTO / ownership / validation: baseline PatientCreateRequest no addresses; candidate versioned /addresses[]/addressLine string, required by approved local registration policy except documented exception; source UI W vs physical optional; no fabricated address.



Acceptance (NOT RUN): legacy payload remains valid; new required policy explicit exception.



### B02.08 — Kode wilayah

Original API R | PROPOSED / OWNER REVIEW | createPatient / holistikCorrectPatientDemographics | CE-037/012/013



DTO / ownership / validation: candidate /addresses[]/{provinceCode,districtCityCode,subdistrictCode,villageCode,regionReleaseId}; codes strings hierarchy; conditional by policy; not baseline additionalProperties:false.



Acceptance (NOT RUN): invalid parent/release rejected.



### B02.09 — Nomor kontak

Original API R | PROPOSED / OWNER REVIEW | createPatient / holistikCreatePatientContact | CE-038



DTO / ownership / validation: baseline contacts shape retain; candidate typed contact {channelType,value,contactRole,priority?}, phone normalization encrypted, masked read; same owner validation, no raw logging.



Acceptance (NOT RUN): invalid phone safe error, restricted read masked.



### B02.11 — Kontak keluarga

Original API R | PROPOSED / OWNER REVIEW | createPatient / holistikCreatePatientContact | CE-038/039



DTO / ownership / validation: candidate contactRole FAMILY, relationshipCode, contactName? conditional; contactId server; family contact not patient or legal guardian. Existing contacts compatibility review.



Acceptance (NOT RUN): family contact cannot authorize consent by relation alone.



### B02.12 — Status verifikasi identitas

Original API R | PROPOSED / OWNER REVIEW | holistikGetPatient | CE-035/042



DTO / ownership / validation: candidate /identityStatus read-only server, local verification distinct /externalResolutionStatus; mask and audit, no direct patch.



Acceptance (NOT RUN): unresolved IHS does not invalidate verified local patient.



### B03.04 — Jenis perubahan

Original API G | PROPOSED / OWNER REVIEW | holistikCorrectPatientDemographics / holistikApplyPatientAlias | CE-040/041/044



DTO / ownership / validation: use distinct existing commands; UI changeKind dispatches correct/merge flow not universal persisted DTO. Merge only approved same_person, ordered locks, exact revisions; demographic PATCH reason.



Acceptance (NOT RUN): correction never creates alias; merge cross-org denied.



### B03.08 — Catatan audit

Original API G | PROPOSED / OWNER REVIEW | holistikRequestPatientMatchReview | CE-040/256



DTO / ownership / validation: reuse /reason and /evidenceFileId; optional additional note only if owner approves, no free audit mutation. Audit immutable server redaction and exact source versions.



Acceptance (NOT RUN): client audit timestamp/actor rejected; reason retained restricted.



### B04.05 — Alamat kontak

Original API G | PROPOSED / OWNER REVIEW | holistikCreatePatientContact / holistikUpdatePatientContact | CE-038



DTO / ownership / validation: candidate /addressLine string nullable only approved contact purpose/retention; encrypt and mask; no copy patient address. Existing route unchanged until DTO approval.



Acceptance (NOT RUN): unauthorized reader cannot view; no mandatory address when no purpose.



### B04.09 — Status verifikasi

Original API R | PROPOSED / OWNER REVIEW | holistikListGuardians / holistikVerifyGuardian | CE-039/038



DTO / ownership / validation: read guardian /status,/verifiedAt,/validTo from authority event; decision/reason/evidence existing verify command; contact verification independent and not guardian. No status direct patch.



Acceptance (NOT RUN): expired guardian invalid; verified phone not authority.



### B05.05 — Status booking

Original API R | PROPOSED / OWNER REVIEW | holistikGetAppointment | CE-047



DTO / ownership / validation: candidate read /status controlled lifecycle projection; use reschedule/cancel commands, no arbitrary status write; current version read.



Acceptance (NOT RUN): booking reschedule atomic release; old status remains history.



### B06.07 — Nomor rujukan

Original API G | PROPOSED / OWNER REVIEW | createRegistration | CE-048/241/242/254; BX-02



DTO / ownership / validation: candidate new version /incomingReferralRef {referenceId,revision} or approved exception ref, conditional applicable verified contract; baseline unchanged. No outgoing referral/SEP equivalence; no raw remote number in URL.



Acceptance (NOT RUN): missing applicable referral holds authorization, urgent care independent.



### B06.08 — Status registrasi

Original API R | PROPOSED / OWNER REVIEW | holistikGetRegistration | CE-048



DTO / ownership / validation: read /status and version from registration lifecycle, distinct Encounter/queue/coverage; existing RegistrationCreated status unchanged; no arbitrary patch.



Acceptance (NOT RUN): remote ACK not registration status transition.



### B07.02 — Kebutuhan layanan

Original API G | PROPOSED / OWNER REVIEW | holistikRecordInitialScreening | CE-052/010



DTO / ownership / validation: candidate /requestedService {serviceId UUID} XOR {text nonblank,reason}; required at actual final screening where applicable, no fabricated catalog match.



Acceptance (NOT RUN): both populated rejected; justified unknown explicit.



### B07.05 — Kemampuan layanan tersedia

Original API G | PROPOSED / OWNER REVIEW | holistikRecordInitialScreening | CE-052



DTO / ownership / validation: candidate /assessedCapability enum AVAILABLE/UNAVAILABLE/UNKNOWN/NOT_ASSESSED; explicit outcome required per policy, no default true; separate facility capability/eligibility. Legacy boolean not confirmed in source, no implicit map.



Acceptance (NOT RUN): unknown not unavailable or available; escalate per SOP.



### B07.07 — Alasan alih layanan

Original API G | PROPOSED / OWNER REVIEW | holistikRecordInitialScreening | CE-052



DTO / ownership / validation: candidate /dispositionReason string conditional for ESCALATE/REFER/REDIRECT and relevant unknown; actual evidence/actor, no financing as clinical red flag.



Acceptance (NOT RUN): redirect without reason rejected.



### B07.08 — Tujuan eskalasi/rujukan

Original API G | PROPOSED / OWNER REVIEW | holistikRecordInitialScreening | CE-052/019/100



DTO / ownership / validation: candidate /escalationDestination typed oneOf internalUnitId / approvedPartnerId / justified text; escalationOwnerId existing separate; actual referral/handover separate operation.



Acceptance (NOT RUN): owner does not prove destination/acceptance.



### B08.01 — Encounter

Original API R | PROPOSED / OWNER REVIEW | holistikListQueueTickets | CE-050/053



DTO / ownership / validation: candidate read /encounterId,/unitVisitId UUID scoped, no manual ticket creation from arbitrary Encounter. Derived actual registration/visit linkage.



Acceptance (NOT RUN): cross-org ticket relation denied.



### B08.04 — Status antrean

Original API R | PROPOSED / OWNER REVIEW | holistikListQueueTickets / holistikCallQueue | CE-053/054



DTO / ownership / validation: candidate read /status and actual milestones, controlled call/delay/recall/no-show; firstCalledAt immutable, no direct write.



Acceptance (NOT RUN): re-call not overwrite first called.



### B09.02 — Nama penanggung

Original API R | PROPOSED / OWNER REVIEW | holistikGetCoverage | CE-161/166/171



DTO / ownership / validation: candidate read /payer {id,displayName} from verified payer, individual financialContact reference only if approved scope; no arbitrary payer name mutation. Masked latest eligibility separate.



Acceptance (NOT RUN): unknown payer does not auto self-pay.



### B10.01 — Jenis informasi disampaikan

Original API G | PROPOSED / OWNER REVIEW | holistikRecordRightsCommunication | CE-055/216



DTO / ownership / validation: derive /informationTypeCode from approved templateVersionId, validate if explicitly supplied in future, no duplicate writable authority; actual communication category pinned.



Acceptance (NOT RUN): template selected but not communicated not evidence.



### B10.08 — Catatan pemahaman

Original API G | PROPOSED / OWNER REVIEW | holistikRecordRightsCommunication | CE-055



DTO / ownership / validation: candidate /comprehensionNote string restricted conditional NOT_UNDERSTOOD/REFUSED or accommodation; status existing, no consent implication.



Acceptance (NOT RUN): not understood requires note/followup per policy.



### B12.03 — Jenis koreksi

Original API G | PROPOSED / OWNER REVIEW | holistikRequestRegistrationCorrection | CE-056/048/166



DTO / ownership / validation: candidate typed correctionType CANCEL/CHANGE_UNIT/CHANGE_PAYER/OTHER_APPROVED with oneOf allowlisted patch and reason, expected version and impact snapshot; retain existing action/patch legacy contract until explicit compatibility. Approve/recheck under lock, no patient swap or auto financial/provider compensation.



Acceptance (NOT RUN): stale approval rejected; started care cannot silently cancel.



## Exit gate

All 51 source IDs retained. No OpenAPI edits, implementation, mocks, network calls, lint or test evidence. Official provider contracts and FHIR profiles unverified; owner approval, physical schema/ETL mapping, exact DTO/version, compatibility and acceptance remain open. Next clinical contract C01–C26. No merge to main.