# Wave D1 — FE/BE handoff: capability, booking, registration, queue and eligibility
29 November 2026 | PROPOSED / OWNER REVIEW / NOT IMPLEMENTED. Continuation C5-D commit 3f518d5bf86a535f0c6e6a97a5dc7955e1031bd8. Scope: Clinic Ready non-lab, dual FKTP/FKRTL plus non-JKN. Original 1,041 fields/95 forms and G/R classifications unchanged. 34 source IDs from Doc41, not 34 new fields. No provider wire, new route/operationId, published schema or runtime.

## 1. Source hierarchy and applicability
Doc38 canonical CE/BX authority, Doc39 JKN staging proposal, Doc40 existing draft command/DTO and Doc41 existing field inventory; C5-C1/C5-D resolve candidate physical and release rules. W01/W05/W06/W11/W15/W16/W23 use existing frontend interaction plan W01–W24 (23 November). S02/S03 local identity/visit are prerequisites, S14 ETL, S15 shared integration/FHIR, S16 BPJS, S19 recovery, S20 UAT. S01 local baseline unchanged. TR-03/04/12 and FR-006/067/068/074/079 are group-level candidate refs; exact field-to-FR and official EP/version unresolved for ALL 34 rows. FHIR * means candidate resource only; exact active SATUSEHAT profile/publisher not verified, N/A means no direct clinical field mapping proposed (review required). Existing operation names are draft/text candidates, not provider endpoints; route and DTO availability must be read from pinned PR1 and Doc40 before implementation.

## 2. Field-level propagation matrix
| Existing ID | Label | Workspace | Authority candidate | JKN projection | Internal operation/owner candidate | FE behavior | BE guard | FHIR | Fixture |
|---|---|---|---|---|---|---|---|---|---|
| A01.05 | Jenis klinik | W01 | CE-002/162/243–246; BX-01 | JKN-01 | Master facility + approved policy (candidate) | Tampilkan jenis fasilitas dan panel capability terpisah; jangan infer FKTP/FKRTL | Resolve service/date/contract/approval; unknown disables external only | N/A | D1-01/02 |
| B05.01 | Pasien | W06 | CE-047 | JKN-03 | holistikCreateAppointment | Pilih patient internal | Tenant active patient; no raw member key | Appointment* | D1-03 |
| B05.02 | Poli | W06 | CE-047 / slot | JKN-03 | holistikListAppointmentSlots | Pilih slot sesuai unit | Derive unit from slot; validate license | Appointment* | D1-03 |
| B05.03 | Praktisi | W06 | CE-047 / slot | JKN-03 | holistikListAppointmentSlots | Pilih praktisi jika relevan | Validate slot/privilege; pooled policy unresolved | Appointment* | D1-03 |
| B05.04 | Tanggal dan jam kunjungan | W06 | CE-047 / slot | JKN-03 | holistikCreateAppointment | Waktu slot terpilih; timezone fasilitas | Derive slot time; not actual arrival | Appointment* | D1-04 |
| B05.05 | Status booking | W06 | CE-047 | JKN-03 | holistikGetAppointment | Read-only booking badge | Local lifecycle independent remote ACK | Appointment* | D1-05 |
| B05.06 | Alasan penjadwalan ulang | W06 | CE-047 | JKN-03 | holistikRescheduleAppointment | Modal alasan dan slot baru | Atomic reserve/release; expected version | Appointment* | D1-06 |
| B05.07 | Alasan pembatalan | W06 | CE-047 | JKN-03 | holistikCancelAppointment | Modal konfirmasi alasan | Allowed state; remote cancellation separate | Appointment* | D1-06 |
| B06.01 | Pasien | W05/W06 | CE-048 | JKN-04 | createRegistration | Pilih pasien terverifikasi lokal | Scoped Patient; no NIK-only identity | Patient/Encounter* | D1-03 |
| B06.02 | Jenis kunjungan | W06 | CE-048 | JKN-04 | createRegistration | Channel kunjungan berbeda dari jenis layanan | Validate arrival channel; no guessed provider enum | Encounter* | D1-07 |
| B06.03 | Unit/poli | W06 | CE-048 | JKN-01/04 | createRegistration | Unit aktif; tampil alasan tidak tersedia | Validate facility license and contract separately | Encounter* | D1-02 |
| B06.04 | Practitioner | W06 | CE-048 | JKN-04 | createRegistration | By-case praktisi | Check scope privilege/schedule | Encounter* | D1-03 |
| B06.05 | Waktu datang | W06 | CE-048/049 | JKN-04 | createRegistration | Read-only waktu datang; backdate via authorized evidence | Server recorded time separate actual time | Encounter* | D1-04 |
| B06.06 | Penanggung biaya | W06/W23 | CE-166 | JKN-01/02 | createRegistration / holistikChangeCoverage | Pilih payer; badge verifikasi terpisah | Coverage owner; no Encounter payer status mutation | Coverage* | D1-08 |
| B06.07 | Nomor rujukan | W06/W23 | CE-048; BX-02 candidate | JKN-05 | createRegistration candidate extension | Incoming referral by-case; masked; not SEP | Typed verified reference; no invented rule | ServiceRequest* | D1-09 |
| B06.08 | Status registrasi | W06 | CE-048 | JKN-04 | holistikGetRegistration | Read-only local status | State machine only, not provider ACK | Encounter* | D1-05 |
| B06.09 | Alasan pembatalan | W06 | CE-048 / correction owner | JKN-04 | holistikRequestRegistrationCorrection | Modal alasan dan dampak | Immutable correction; reconcile prior effect | Encounter* | D1-06 |
| B06.10 | Nomor registrasi | W06 | CE-048 | JKN-04 | createRegistration response | Read-only local number | Generated, org scope; not PCare ID | N/A | D1-10 |
| B06.11 | Encounter ID | W06/W11 | CE-049 | JKN-04 | createRegistration response | Hidden technical key; local encounter link | Atomic registration/encounter; no SEP substitution | Encounter* | D1-10 |
| B06.12 | Idempotency key | W06 | Shared command infra candidate | JKN-04 | createRegistration header candidate | Generate once per intent; retain on uncertain retry | Same key/body replay; changed body conflict; not CE-247 key | N/A | D1-11 |
| B08.01 | Encounter | W06 | CE-053/049 | JKN-03 | holistikListQueueTickets | Open local encounter | Check active scope/unit visit | N/A | D1-03 |
| B08.02 | Unit antrean | W06 | CE-053 | JKN-03 | holistikListQueueTickets | Filter unit | Scope unit visit; no arbitrary reassignment | N/A | D1-03 |
| B08.03 | Nomor antrean | W06 | CE-053 | JKN-03 | holistikGetQueueDisplay | Read-only number; public display no PHI | Server generated per org/unit/date | N/A | D1-10 |
| B08.04 | Status antrean | W06 | CE-053/054 | JKN-03 | holistikListQueueTickets | Show action guards; local/remote status separate | Approved queue transitions; actual state source | N/A | D1-05 |
| B08.05 | Waktu panggil | W06 | CE-054 | JKN-03 | holistikCallQueue | Read-only actual time | Store immutable actual event; no invented send time | N/A | D1-04 |
| B08.06 | Alasan tunda | W06 | CE-054 | JKN-03 | holistikDelayQueue | Required modal reason | Valid state, scoped actor, nonempty reason | N/A | D1-12 |
| B08.07 | Alasan no-show | W06 | CE-054 | JKN-03 | holistikMarkQueueNoShow | Required modal reason; warn if care started | Reject after clinical start; no automatic encounter cancellation | N/A | D1-12 |
| B08.08 | Petugas | W06 | CE-054 | JKN-03 | Queue commands | Read-only actor for authorized staff | Derive session actor; no public actor data | N/A | D1-13 |
| B09.01 | Kategori pembayar | W23 | CE-166 | JKN-01/02 | holistikGetCoverage / holistikChangeCoverage | Payer selector; non-JKN no BPJS actions | Derive payer category from master; pin revision | Coverage* | D1-08 |
| B09.02 | Nama penanggung | W23 | CE-166 / payer owner | JKN-02 | holistikGetCoverage | Display approved payer; individual contact by-case | No arbitrary insurer alias as provider code | Coverage* | D1-08 |
| B09.03 | Nomor polis/keanggotaan | W23 | CE-043/166 | JKN-02 | holistikCreatePatientPayerIdentifier / holistikChangeCoverage | Masked input; reveal only authorized | Encrypt, tenant/payer scope; no NIK/IHS substitution | Coverage* | D1-13 |
| B09.04 | Tanggal verifikasi | W23 | CE-167 | JKN-02 | holistikGetEligibility | Read-only verified check time; unknown shown | Actual verified evidence not request time | N/A | D1-14 |
| B09.05 | Status eligibility | W23 | CE-166/167/170 | JKN-02/05 | holistikGetEligibility / holistikRequestEligibility | Pending/unknown/expired distinct; do not auto-self-pay | Exact coverage/version/evidence; eligibility != authorization | Coverage* | D1-14/15 |
| B09.06 | Status biaya pasien | W23/W15/W16 | Billing owner; CE-166 reference | JKN-06/09 | holistikGetCoverage + billing projection candidate | Read-only responsibility and payment separate | No auto patient charge on denial; no clinical change | N/A | D1-16 |

## 3. Shared component and state contracts (not new source field IDs)
- W01 capability panel: show facility classification separately from per-service effective approved contract, connection and mapping. Display unavailable/unknown/enabled plus reason; FE cannot override. BE re-evaluates for each visit and target; pin historical revision. No external activation by changing clinic type.
- W06 registration/queue: use a shared local patient/registration/encounter, booking and actual queue history. Distinguish arrival, call, received time, source precision; source event occurs once. External PCare registration/visit refs remain typed CE-241/242, linked to exact source revision. No invented timestamps or duplicate local visit.
- W23 payer card: payer selection, member masked, eligibility panel, separate authorization panel (BX-02 candidate lifecycle), PCare reference status (BX-03), independent delivery status. For non-JKN show not applicable; FKTP no default SEP; FKRTL show authorization only when verified policy requires it. Urgent care and signed chart independent of eligibility, provider outage or claim/ACK. Do not silently switch payer or make patient responsible. Explicit correction/approval only.
- W24 QA: synthetic three tenant-scoped journeys; DEMO/SIMULASI label on all external results. Public queue display no patient/member identifiers. FE error state shows actionable redacted reason, correlation ID, reload/reconcile action as permitted, not raw provider body. BE validates auth, tenant, current revision, capability, idempotency and exact reference regardless FE visibility. No new HTTP endpoints or fake provider data.
- CE-247 sole sender via transactional outbox + fenced attempt and dependency DAG; CE-253 inbound dedupe and conflict quarantine. JKN-10 expected obligations derived independently, exact source/variant/contract/payload ACK; unknown/ambiguous/stale/missing remain distinct. No direct FE-to-provider call or retry on ambiguous mutation.

## 4. Sprint handoff (candidate, not backlog approval)
| Sprint | FE deliverable | BE/Data deliverable | Exit evidence |
|---|---|---|---|
| S02/S03 | W05/W06 local forms and safe read-only keys | existing MPI/visit/coverage owners, guard and idempotency contract; no provider enablement | local regression D1-03/04/06/10/11/12 |
| S14 | status projection read model | JKN-01–05 and JKN-10 cutoff/watermark, no fake connection | as-of replay, exact scope |
| S15 | redacted shared delivery status | outbox, exact revision ACK, fenced dispatch, inbound dedupe | D1-17/18 + integration fixtures |
| S16 | W01 capability + W23 applicable JKN panels | approved provider contract and BX-01–03 only after evidence | D1-01/02/07/08/09/14/15, sandbox pending |
| S19 | downtime/reconcile worklist | pause/fence/readback before resend, restore | D1-18 and DR evidence |
| S20 | W24 role scenario runner | execute approved acceptance, security, EP/FHIR signoff | all fixtures plus G1–G7 evidence |

## 5. QA acceptance — all NOT_RUN
| ID | Scenario | Expected |
|---|---|---|
| D1-01 | Clinic type FKRTL-like but no verified JKN contract | Local service only; external action disabled with reason |
| D1-02 | Capability unknown/overlap or license inactive | Unknown/conflict external; safety/license guard still enforced |
| D1-03 | Cross-org patient, practitioner, unit or slot | 403/404 per approved security contract; no data exposure |
| D1-04 | Booking time, actual arrival and provider receipt differ | Display separate instants; date precision preserved |
| D1-05 | Provider technical ACK while local booking/queue pending | No local lifecycle transition |
| D1-06 | Reschedule/cancel stale version or uncertain remote effect | Reject stale local command; reconcile remote effect independently |
| D1-07 | Referral channel vs outpatient service type | No assumed provider enum or SEP |
| D1-08 | Non-JKN then switch to BPJS | No initial JKN dispatch; new authorized coverage revision, no reuse old check |
| D1-09 | FKTP no SEP; FKRTL authorization required but missing | FKTP PCare if verified only; FKRTL dependent action held, urgent care independent |
| D1-10 | Duplicate registration/queue intent | One local record, independent restricted external reference |
| D1-11 | Same key same body, then changed body | Replay same result; conflict changed body; no blind retry ambiguous remote mutation |
| D1-12 | No-show after clinical work starts | Reject; no encounter cancel; reason required for allowed queue actions |
| D1-13 | Unauthorized member lookup or public display | Mask/deny; no PHI or raw secrets in logs |
| D1-14 | Eligibility pending, timeout, expired or absent expiry | Unknown/pending/expired distinct; no invented validity or ineligible label |
| D1-15 | Eligibility verified but authorization unknown | Show separate panels; no authorization claim |
| D1-16 | Provider rejection after local signed chart or unpaid invoice | No chart rewrite or automatic patient liability |
| D1-17 | PCare registration and visit refs coexist | Two typed restricted refs, one local visit; no duplicate clinical record |
| D1-18 | Old source revision ACK or unknown provider outcome | No current advance; reconcile CE-247 exact key before retry |

## 6. Agent guardrail and closure
FE agent: use existing workspace and shared components, do not create new clinical forms; mock with synthetic fixtures only; do not represent draft enum as approved DTO. BE agent: do not add migration, route, enum, provider endpoint or new source IDs until CC01–07 and affected CL/IMP approval; document contract delta and preserve main. QA: fixture IDs are proposed, no executed results. All 34 rows have pending exact official EP, FHIR profile where relevant, provider field/version and final schema owner decision. Current increment trace coverage 34 unique source IDs; no semantic closure claim. Next D2 clinical/referral/pharmacy, D3 finance/quality/delivery, D4 agent/sprint propagation and consistency readback; no scope lab or production activation.
