# Visit extension — v0.5.0-draft

28 operasi tambahan (10 booking/antrean + 18 lifecycle, skrining, display, coverage, consent, koreksi) dari Doc12/TR-04-01 dan TR-04-04. Bukan scope sprint yang sudah disetujui. [OpenAPI](../../openapi/visit-extension.json) | [Postman](../../postman/visit-extension.postman_collection.json) | [Registry](../../openapi/visit-catalog.json) | [Konvensi](../contract-conventions.md).

## Alur FE/BE

1. B05: cari slot, pilih pasien aktif, konfirmasi booking; tampilkan hasil commit, bukan kapasitas advisory. Reschedule/cancel/no-show mengirim command, bukan PATCH status.
2. B06: check-in walk-in menggunakan [P03](../endpoints/createRegistration.md). Appointment check-in belum tersedia pada DTO baseline; jangan kirim appointmentId ke P03 sebelum freeze extension.
3. B08: [GET queue](../endpoints/holistikListQueueTickets.md) lalu call/delay/recall/no-show. Serving dimulai melalui command Encounter start; served/complete masih menunggu kontrak klinis. No-show tidak menutup Encounter.

## Operasi

| Method | Path | operationId | Izin |
|---|---|---|---|
| GET | `/appointment-slots` | `holistikListAppointmentSlots` | appointment.read |
| POST | `/appointments` | `holistikCreateAppointment` | appointment.create |
| GET | `/appointments/{id}` | `holistikGetAppointment` | appointment.read |
| POST | `/appointments/{id}/reschedule` | `holistikRescheduleAppointment` | appointment.update |
| POST | `/appointments/{id}/cancel` | `holistikCancelAppointment` | appointment.cancel |
| POST | `/appointments/{id}/no-show` | `holistikMarkAppointmentNoShow` | appointment.update |
| POST | `/queue-tickets/{id}/call` | `holistikCallQueue` | queue.manage |
| POST | `/queue-tickets/{id}/delay` | `holistikDelayQueue` | queue.manage |
| POST | `/queue-tickets/{id}/recall` | `holistikRecallQueue` | queue.manage |
| POST | `/queue-tickets/{id}/no-show` | `holistikMarkQueueNoShow` | queue.manage |

### holistikListAppointmentSlots

Izin: appointment.read. Kapasitas advisory; filter scope aktif; validasi from <= to; bukan reservasi.

Scope organisasi server-side, audit actor/version/trace. Read-only; no-store. 

Trace: Doc12/TR-04-01; Doc10/11/38/39. B05/M01; FR-005/069; EA scheduling; FHIR Appointment/Slot bukan kiriman default; Mobile JKN kondisional; PKP3#01 kandidat; UAT-V01.

Acceptance belum diuji: valid scope; cross-tenant ditolak; hasil kosong atau detail scoped benar. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: tidak ada body. Response: `Slot` array; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikCreateAppointment

Izin: appointment.create. Pasien canonical aktif; verifikasi jadwal, hari libur, privilege, kecocokan layanan dan kapasitas dengan lock. Slot terakhir hanya dapat dipesan sekali sesuai kapasitas.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. 

Trace: Doc12/TR-04-01; Doc10/11/38/39. B05/M01; FR-005/069; EA scheduling; FHIR Appointment/Slot bukan kiriman default; Mobile JKN kondisional; PKP3#01 kandidat; UAT-V01.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: `patientId` (uuid; wajib), `slotId` (uuid; wajib), `serviceId` (uuid; wajib), `bookingChannel` (string; wajib). Response: `Appointment`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikGetAppointment

Izin: appointment.read. Hanya booking dalam scope yang diizinkan; tidak mengembalikan PII tak diperlukan.

Scope organisasi server-side, audit actor/version/trace. Read-only; no-store. 

Trace: Doc12/TR-04-01; Doc10/11/38/39. B05/M01; FR-005/069; EA scheduling; FHIR Appointment/Slot bukan kiriman default; Mobile JKN kondisional; PKP3#01 kandidat; UAT-V01.

Acceptance belum diuji: valid scope; cross-tenant ditolak; hasil kosong atau detail scoped benar. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: tidak ada body. Response: `Appointment`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikRescheduleAppointment

Izin: appointment.update. Booking confirmed; kunci slot lama/baru dengan urutan konsisten. Reservasi pengganti dan pelepasan lama dalam satu transaksi; gagal berarti booking lama tetap utuh.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. If-Match wajib sebagai kandidat; baseline konflik 409; 412/428 belum disetujui.

Trace: Doc12/TR-04-01; Doc10/11/38/39. B05/M01; FR-005/069; EA scheduling; FHIR Appointment/Slot bukan kiriman default; Mobile JKN kondisional; PKP3#01 kandidat; UAT-V01.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: `newSlotId` (uuid; wajib), `reason` (string; wajib). Response: `Appointment`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikCancelAppointment

Izin: appointment.cancel. Hanya sebelum check-in; lepas kapasitas tepat sekali, histori tetap ada.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. If-Match wajib sebagai kandidat; baseline konflik 409; 412/428 belum disetujui.

Trace: Doc12/TR-04-01; Doc10/11/38/39. B05/M01; FR-005/069; EA scheduling; FHIR Appointment/Slot bukan kiriman default; Mobile JKN kondisional; PKP3#01 kandidat; UAT-V01.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: `reason` (string; wajib). Response: `Appointment`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikMarkAppointmentNoShow

Izin: appointment.update. Hanya confirmed melewati ambang SOP; tolak checked_in; lepaskan kapasitas sesuai kebijakan yang belum freeze.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. If-Match wajib sebagai kandidat; baseline konflik 409; 412/428 belum disetujui.

Trace: Doc12/TR-04-01; Doc10/11/38/39. B05/M01; FR-005/069; EA scheduling; FHIR Appointment/Slot bukan kiriman default; Mobile JKN kondisional; PKP3#01 kandidat; UAT-V01.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: `reason` (string; wajib). Response: `Appointment`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikCallQueue

Izin: queue.manage. Waiting → called; panggilan ulang saat called perlu event terpisah dan firstCalledAt tetap; no-show/serving/served ditolak.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. If-Match wajib sebagai kandidat; baseline konflik 409; 412/428 belum disetujui.

Trace: Doc12/TR-04-04; Doc10/11/38/39. B08/M01; FR-007/068; EA queue; bukan status FHIR Encounter; BPJS mapping kondisional; PKP3#02 kandidat; UAT-V04.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: tidak ada body. Response: `QueueTicket`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikDelayQueue

Izin: queue.manage. Waiting/called → delayed; alasan tercatat.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. If-Match wajib sebagai kandidat; baseline konflik 409; 412/428 belum disetujui.

Trace: Doc12/TR-04-04; Doc10/11/38/39. B08/M01; FR-007/068; EA queue; bukan status FHIR Encounter; BPJS mapping kondisional; PKP3#02 kandidat; UAT-V04.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: `reason` (string; wajib). Response: `QueueTicket`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikRecallQueue

Izin: queue.manage. Delayed → called; firstCalledAt hanya diisi jika belum pernah dipanggil.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. If-Match wajib sebagai kandidat; baseline konflik 409; 412/428 belum disetujui.

Trace: Doc12/TR-04-04; Doc10/11/38/39. B08/M01; FR-007/068; EA queue; bukan status FHIR Encounter; BPJS mapping kondisional; PKP3#02 kandidat; UAT-V04.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: tidak ada body. Response: `QueueTicket`; schema dan contoh lengkap pada OpenAPI/Postman.

### holistikMarkQueueNoShow

Izin: queue.manage. Tolak jika pelayanan sudah dimulai; tidak otomatis membatalkan Encounter. Allowed source states belum freeze.

Scope organisasi server-side, audit actor/version/trace. Idempotency-Key wajib; audit/outbox dalam transaksi sesuai kebijakan. If-Match wajib sebagai kandidat; baseline konflik 409; 412/428 belum disetujui.

Trace: Doc12/TR-04-04; Doc10/11/38/39. B08/M01; FR-007/068; EA queue; bukan status FHIR Encounter; BPJS mapping kondisional; PKP3#02 kandidat; UAT-V04.

Acceptance belum diuji: valid scope; cross-tenant ditolak; replay tidak menggandakan efek, konflik versi/state ditolak, rollback atomik. Enum, kebijakan waktu, permission dan EP belum freeze.

Request: `reason` (string; wajib). Response: `QueueTicket`; schema dan contoh lengkap pada OpenAPI/Postman.

## Freeze blockers (batch booking/antrean)

Appointment check-in/P03 version, bookingChannel enum, status enum dan release capacity/no-show threshold, slot time range format/date timezone, locking/allocator, If-Match 409 vs 412/428, public queue credential, screening escalation, consent, eligibility, correction lifecycle, P15. ETL status history dan delivery partner terpisah; tidak mengirim booking/queue sebagai FHIR default. EP internal kandidat; evidence GAP. Semua contoh sintetis independen dan belum dieksekusi.


## Batch 2 — lifecycle, screening, eligibility, consent dan koreksi

- `GET /registrations/{id}` — holistikGetRegistration (02)
- `GET /encounters` — holistikListEncounterWorklist (02)
- `POST /encounters/{id}/start` — holistikStartEncounter (02)
- `POST /encounters/{id}/unit-visits` — holistikCreateUnitVisit (02)
- `POST /registrations/{id}/initial-screenings` — holistikRecordInitialScreening (03)
- `GET /queue-display` — holistikGetQueueDisplay (04)
- `GET /registrations/{id}/coverage` — holistikGetCoverage (05)
- `POST /registrations/{id}/coverage/verifications` — holistikRequestEligibility (05)
- `GET /registrations/{id}/coverage/verifications/{checkId}` — holistikGetEligibility (05)
- `POST /registrations/{id}/coverage/change` — holistikChangeCoverage (05)
- `GET /consent-templates` — holistikListConsentTemplates (06)
- `POST /registrations/{id}/rights-communications` — holistikRecordRightsCommunication (06)
- `POST /consents/actions` — createConsentActionProposed (06)
- `GET /patients/{id}/consents` — holistikListPatientConsents (06)
- `GET /registrations/{id}/cancellation-impact` — holistikPreviewRegistrationCancellation (07)
- `POST /registrations/{id}/corrections` — holistikRequestRegistrationCorrection (07)
- `POST /registration-corrections/{id}/approve` — holistikApproveRegistrationCorrection (07)
- `POST /registration-corrections/{id}/apply` — holistikApplyRegistrationCorrection (07)

### holistikGetRegistration

`GET /registrations/{id}` → 200. Izin: registration.read. Detail administratif scoped; tidak menyamakan version registration dengan Encounter; DTO ringkas kandidat.

Scope organisasi/actor dari server, no-store dan audit aman. Read-only, hasil scoped. 

Trace Doc12/TR-04-02, Doc10/11/38/39. B06 M01/M02; FR-006/067/068, US-CORE-09, WF-01; Encounter mapping kandidat; PCare sesuai kontrak; PKP3#01–02, PMKP2#01; EA encounter/MPI; UAT-V02. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; scope dan masking valid. Detail administratif scoped; tidak menyamakan version registration dengan Encounter; DTO ringkas kandidat. Enum/permission/SOP/field kandidat belum freeze.

Request: tanpa body. Response: `VisitRegistration`.

### holistikListEncounterWorklist

`GET /encounters` → 200. Izin: encounter.read. Filter unit/role/purpose efektif; tidak membuka PHI lintas unit.

Scope organisasi/actor dari server, no-store dan audit aman. Read-only, hasil scoped. 

Trace Doc12/TR-04-02, Doc10/11/38/39. B06 M01/M02; FR-006/067/068, US-CORE-09, WF-01; Encounter mapping kandidat; PCare sesuai kontrak; PKP3#01–02, PMKP2#01; EA encounter/MPI; UAT-V02. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; scope dan masking valid. Filter unit/role/purpose efektif; tidak membuka PHI lintas unit. Enum/permission/SOP/field kandidat belum freeze.

Request: tanpa body. Response: `EncounterWorklistItem` array.

### holistikStartEncounter

`POST /encounters/{id}/start` → 200. Izin: encounter.start. Verifikasi identitas, privilege, screening dan consent yang relevan menurut SOP; jangan blokir hanya karena pembayaran, eligibility atau IHS. Update Encounter, UnitVisit, queue secara koheren, audit dan event. Emergency exception via SOP, bukan bypass flag.

Scope organisasi/actor dari server, no-store dan audit aman. Idempotency-Key; mutasi + audit/outbox atomik sesuai kebijakan, replay identik tidak menggandakan efek. If-Match versi aggregate terkait; 409 baseline, 412/428 usulan.

Trace Doc12/TR-04-02, Doc10/11/38/39. B06 M01/M02; FR-006/067/068, US-CORE-09, WF-01; Encounter mapping kandidat; PCare sesuai kontrak; PKP3#01–02, PMKP2#01; EA encounter/MPI; UAT-V02. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; retry identik, payload berbeda konflik, state/version guard, rollback tanpa efek parsial. Verifikasi identitas, privilege, screening dan consent yang relevan menurut SOP; jangan blokir hanya karena pembayaran, eligibility atau IHS. Update Encounter, UnitVisit, queue secara koheren, audit dan event. Emergency exception via SOP, bukan bypass flag. Enum/permission/SOP/field kandidat belum freeze.

Request: `unitVisitId` (uuid, wajib). Response: `EncounterStarted`.

### holistikCreateUnitVisit

`POST /encounters/{id}/unit-visits` → 201. Izin: encounter.transfer. Handover dan disposition unit sebelumnya wajib; satu Encounter tetap sama; queue baru jika dibutuhkan; tenant-safe FK.

Scope organisasi/actor dari server, no-store dan audit aman. Idempotency-Key; mutasi + audit/outbox atomik sesuai kebijakan, replay identik tidak menggandakan efek. If-Match versi aggregate terkait; 409 baseline, 412/428 usulan.

Trace Doc12/TR-04-02, Doc10/11/38/39. B06 M01/M02; FR-006/067/068, US-CORE-09, WF-01; Encounter mapping kandidat; PCare sesuai kontrak; PKP3#01–02, PMKP2#01; EA encounter/MPI; UAT-V02. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; retry identik, payload berbeda konflik, state/version guard, rollback tanpa efek parsial. Handover dan disposition unit sebelumnya wajib; satu Encounter tetap sama; queue baru jika dibutuhkan; tenant-safe FK. Enum/permission/SOP/field kandidat belum freeze.

Request: `unitId` (uuid, wajib), `locationId` (uuid, wajib), `practitionerId` (uuid, opsional/kondisional), `reason` (string, wajib). Response: `UnitVisitCreated`.

### holistikRecordInitialScreening

`POST /registrations/{id}/initial-screenings` → 201. Izin: screening.write. Protokol efektif; red flag wajib eskalasi segera dengan penanggung jawab sesuai SOP; jangan tunggu eligibility. Bukan triase IGD; actor server.

Scope organisasi/actor dari server, no-store dan audit aman. Idempotency-Key; mutasi + audit/outbox atomik sesuai kebijakan, replay identik tidak menggandakan efek. If-Match versi aggregate terkait; 409 baseline, 412/428 usulan.

Trace Doc12/TR-04-03, Doc10/11/38/39. B07 M01/M02; FR-006/074; Observation hanya jika profil relevan; BPJS internal kecuali kontrak; PKP3#03–04, PKP7; EA clinical safety; UAT-V03. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; retry identik, payload berbeda konflik, state/version guard, rollback tanpa efek parsial. Protokol efektif; red flag wajib eskalasi segera dengan penanggung jawab sesuai SOP; jangan tunggu eligibility. Bukan triase IGD; actor server. Enum/permission/SOP/field kandidat belum freeze.

Request: `protocolVersionId` (uuid, wajib), `complaintText` (string, opsional/kondisional), `redFlagPresent` (boolean, wajib), `specialNeeds` (string, opsional/kondisional), `disposition` (string, wajib), `escalationOwnerId` (uuid, opsional/kondisional), `assessedAt` (date-time, wajib). Response: `InitialScreening`.

### holistikGetQueueDisplay

`GET /queue-display` → 200. Izin: display scoped credential. Read model khusus display; hanya nomor dan label unit, tanpa nama, MRN, patientId, encounterId, atau PII. Credential unit-bound.

Scope organisasi/actor dari server, no-store dan audit aman. Read-only, hasil scoped. 

Trace Doc12/TR-04-04, Doc10/11/38/39. B08 M01; FR-007/068; antrean bukan Encounter status; mapping BPJS kondisional; PKP3#02; EA queue; UAT-V04. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; scope dan masking valid. Read model khusus display; hanya nomor dan label unit, tanpa nama, MRN, patientId, encounterId, atau PII. Credential unit-bound. Enum/permission/SOP/field kandidat belum freeze.

Request: tanpa body. Response: `QueueDisplayItem` array.

### holistikGetCoverage

`GET /registrations/{id}/coverage` → 200. Izin: coverage.read. Hanya pemilihan aktif dan referensi pemeriksaan aman; eligibility bukan status klinis.

Scope organisasi/actor dari server, no-store dan audit aman. Read-only, hasil scoped. 

Trace Doc12/TR-04-05, Doc10/11/38/39. B09 M01/M13/M14; FR-006/026/027/064/067/079; Coverage kondisional; BPJS verifikasi peserta terpisah; PKP3#01, PKP12#03; EA payer/adapter; UAT-V05. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; scope dan masking valid. Hanya pemilihan aktif dan referensi pemeriksaan aman; eligibility bukan status klinis. Enum/permission/SOP/field kandidat belum freeze.

Request: tanpa body. Response: `CoverageView`.

### holistikRequestEligibility

`POST /registrations/{id}/coverage/verifications` → 202. Izin: coverage.verify. Payer bila ada harus sama dengan pilihan aktif. Gunakan identifier tersimpan, adapter terverifikasi. 202 berarti job pending, bukan eligible; tanpa kontrak 422 ADAPTER_NOT_CONFIGURED. Tidak ada partner mock.

Scope organisasi/actor dari server, no-store dan audit aman. Idempotency-Key; mutasi + audit/outbox atomik sesuai kebijakan, replay identik tidak menggandakan efek. If-Match versi aggregate terkait; 409 baseline, 412/428 usulan.

Trace Doc12/TR-04-05, Doc10/11/38/39. B09 M01/M13/M14; FR-006/026/027/064/067/079; Coverage kondisional; BPJS verifikasi peserta terpisah; PKP3#01, PKP12#03; EA payer/adapter; UAT-V05. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; retry identik, payload berbeda konflik, state/version guard, rollback tanpa efek parsial. Payer bila ada harus sama dengan pilihan aktif. Gunakan identifier tersimpan, adapter terverifikasi. 202 berarti job pending, bukan eligible; tanpa kontrak 422 ADAPTER_NOT_CONFIGURED. Tidak ada partner mock. Enum/permission/SOP/field kandidat belum freeze.

Request: `payerId` (uuid, opsional/kondisional). Response: `EligibilityAccepted`.

### holistikGetEligibility

`GET /registrations/{id}/coverage/verifications/{checkId}` → 200. Izin: coverage.read. Check harus milik registrasi; timeout/ambiguous → unknown, bukan eligible; validUntil berlaku hanya untuk hasil yang valid.

Scope organisasi/actor dari server, no-store dan audit aman. Read-only, hasil scoped. 

Trace Doc12/TR-04-05, Doc10/11/38/39. B09 M01/M13/M14; FR-006/026/027/064/067/079; Coverage kondisional; BPJS verifikasi peserta terpisah; PKP3#01, PKP12#03; EA payer/adapter; UAT-V05. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; scope dan masking valid. Check harus milik registrasi; timeout/ambiguous → unknown, bukan eligible; validUntil berlaku hanya untuk hasil yang valid. Enum/permission/SOP/field kandidat belum freeze.

Request: tanpa body. Response: `EligibilityView`.

### holistikChangeCoverage

`POST /registrations/{id}/coverage/change` → 200. Izin: coverage.manage. Periksa dampak invoice; versi baru; jangan ubah menjadi self-pay diam-diam. Hasil eligibility lama tidak diterapkan ke pilihan baru.

Scope organisasi/actor dari server, no-store dan audit aman. Idempotency-Key; mutasi + audit/outbox atomik sesuai kebijakan, replay identik tidak menggandakan efek. If-Match versi aggregate terkait; 409 baseline, 412/428 usulan.

Trace Doc12/TR-04-05, Doc10/11/38/39. B09 M01/M13/M14; FR-006/026/027/064/067/079; Coverage kondisional; BPJS verifikasi peserta terpisah; PKP3#01, PKP12#03; EA payer/adapter; UAT-V05. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; retry identik, payload berbeda konflik, state/version guard, rollback tanpa efek parsial. Periksa dampak invoice; versi baru; jangan ubah menjadi self-pay diam-diam. Hasil eligibility lama tidak diterapkan ke pilihan baru. Enum/permission/SOP/field kandidat belum freeze.

Request: `payerId` (uuid, wajib), `patientPayerIdentifierId` (uuid, opsional/kondisional), `reason` (string, wajib). Response: `CoverageView`.

### holistikListConsentTemplates

`GET /consent-templates` → 200. Izin: consent.read. Hanya versi aktif sesuai konteks dan bahasa; contentRef scoped, bukan URL publik.

Scope organisasi/actor dari server, no-store dan audit aman. Read-only, hasil scoped. 

Trace Doc12/TR-04-06, Doc10/11/38/39. B10/B11 M21/M01; FR-008/061/074; Consent jika profil mengharuskan; BPJS internal kecuali kontrak; PKP1#01–04, PKP2#01, PKP12#03; EA consent/security; UAT-V06. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; scope dan masking valid. Hanya versi aktif sesuai konteks dan bahasa; contentRef scoped, bukan URL publik. Enum/permission/SOP/field kandidat belum freeze.

Request: tanpa body. Response: `ConsentTemplate` array.

### holistikRecordRightsCommunication

`POST /registrations/{id}/rights-communications` → 201. Izin: rights.write. Wali bersyarat wajib jika recipientType guardian; bukti edukasi bukan consent; verifikasi versi template.

Scope organisasi/actor dari server, no-store dan audit aman. Idempotency-Key; mutasi + audit/outbox atomik sesuai kebijakan, replay identik tidak menggandakan efek. If-Match versi aggregate terkait; 409 baseline, 412/428 usulan.

Trace Doc12/TR-04-06, Doc10/11/38/39. B10/B11 M21/M01; FR-008/061/074; Consent jika profil mengharuskan; BPJS internal kecuali kontrak; PKP1#01–04, PKP2#01, PKP12#03; EA consent/security; UAT-V06. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; retry identik, payload berbeda konflik, state/version guard, rollback tanpa efek parsial. Wali bersyarat wajib jika recipientType guardian; bukti edukasi bukan consent; verifikasi versi template. Enum/permission/SOP/field kandidat belum freeze.

Request: `templateVersionId` (uuid, wajib), `recipientType` (string, wajib), `guardianId` (uuid, opsional/kondisional), `channel` (string, wajib), `languageCode` (string, wajib), `accommodation` (string, opsional/kondisional), `communicatedAt` (date-time, wajib), `comprehensionStatus` (string, wajib). Response: `RightsCommunication`.

### createConsentActionProposed

`POST /consents/actions` → 201. Izin: clinical.consent.write. P11 kandidat; accept/decline perlu templateId,purpose,scope; revoke perlu consentId,reason dan If-Match; wali wajib scope/periode sah; evidence/legal basis sesuai SOP. Consent tujuan berbeda tidak blanket. Penolakan sekunder tidak menghambat layanan yang tidak memerlukan consent tersebut.

Scope organisasi/actor dari server, no-store dan audit aman. Idempotency-Key; mutasi + audit/outbox atomik sesuai kebijakan, replay identik tidak menggandakan efek. 

Trace Doc12/TR-04-06, Doc10/11/38/39. B10/B11 M21/M01; FR-008/061/074; Consent jika profil mengharuskan; BPJS internal kecuali kontrak; PKP1#01–04, PKP2#01, PKP12#03; EA consent/security; UAT-V06. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; retry identik, payload berbeda konflik, state/version guard, rollback tanpa efek parsial. P11 kandidat; accept/decline perlu templateId,purpose,scope; revoke perlu consentId,reason dan If-Match; wali wajib scope/periode sah; evidence/legal basis sesuai SOP. Consent tujuan berbeda tidak blanket. Penolakan sekunder tidak menghambat layanan yang tidak memerlukan consent tersebut. Enum/permission/SOP/field kandidat belum freeze.

Request: `patientId` (uuid, wajib), `registrationId` (uuid, opsional/kondisional), `encounterId` (uuid, opsional/kondisional), `consentId` (uuid, opsional/kondisional), `templateId` (uuid, opsional/kondisional), `action` (string, wajib), `signerType` (string, wajib), `guardianId` (uuid, opsional/kondisional), `purpose` (string, opsional/kondisional), `scope` (string, opsional/kondisional), `decisionAt` (date-time, wajib), `evidenceFileId` (uuid, opsional/kondisional), `reason` (string, opsional/kondisional). Response: `ConsentAction`.

### holistikListPatientConsents

`GET /patients/{id}/consents` → 200. Izin: consent.read. Effective state sesuai tujuan dan lingkup; tanpa evidence file kecuali izin terpisah.

Scope organisasi/actor dari server, no-store dan audit aman. Read-only, hasil scoped. 

Trace Doc12/TR-04-06, Doc10/11/38/39. B10/B11 M21/M01; FR-008/061/074; Consent jika profil mengharuskan; BPJS internal kecuali kontrak; PKP1#01–04, PKP2#01, PKP12#03; EA consent/security; UAT-V06. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; scope dan masking valid. Effective state sesuai tujuan dan lingkup; tanpa evidence file kecuali izin terpisah. Enum/permission/SOP/field kandidat belum freeze.

Request: tanpa body. Response: `ConsentView` array.

### holistikPreviewRegistrationCancellation

`GET /registrations/{id}/cancellation-impact` → 200. Izin: registration.cancel. Read-only advisory; blockers bila started/signed/dispense/payment; preview bukan otorisasi final.

Scope organisasi/actor dari server, no-store dan audit aman. Read-only, hasil scoped. 

Trace Doc12/TR-04-07, Doc10/11/38/39. B12 M01/M05; FR-006/042/067/068/074; FHIR cancellation setelah review fakta/profil; BPJS sesuai kontrak; PKP3#02, PKP12#01; EA workflow/audit; UAT-V07. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; scope dan masking valid. Read-only advisory; blockers bila started/signed/dispense/payment; preview bukan otorisasi final. Enum/permission/SOP/field kandidat belum freeze.

Request: tanpa body. Response: `CancellationImpact`.

### holistikRequestRegistrationCorrection

`POST /registrations/{id}/corrections` → 201. Izin: registration.correct. Patch allowlist kandidat belum freeze; no patient swap atau status terminal client. Snapshot impact; reason wajib; tidak mutasi registrasi langsung.

Scope organisasi/actor dari server, no-store dan audit aman. Idempotency-Key; mutasi + audit/outbox atomik sesuai kebijakan, replay identik tidak menggandakan efek. If-Match versi aggregate terkait; 409 baseline, 412/428 usulan.

Trace Doc12/TR-04-07, Doc10/11/38/39. B12 M01/M05; FR-006/042/067/068/074; FHIR cancellation setelah review fakta/profil; BPJS sesuai kontrak; PKP3#02, PKP12#01; EA workflow/audit; UAT-V07. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; retry identik, payload berbeda konflik, state/version guard, rollback tanpa efek parsial. Patch allowlist kandidat belum freeze; no patient swap atau status terminal client. Snapshot impact; reason wajib; tidak mutasi registrasi langsung. Enum/permission/SOP/field kandidat belum freeze.

Request: `action` (string, wajib), `reason` (string, wajib), `patch` (object, opsional/kondisional). Response: `CorrectionView`.

### holistikApproveRegistrationCorrection

`POST /registration-corrections/{id}/approve` → 200. Izin: registration.approve. Maker-checker; approver independen; approval tidak berarti apply; recheck impact.

Scope organisasi/actor dari server, no-store dan audit aman. Idempotency-Key; mutasi + audit/outbox atomik sesuai kebijakan, replay identik tidak menggandakan efek. If-Match versi aggregate terkait; 409 baseline, 412/428 usulan.

Trace Doc12/TR-04-07, Doc10/11/38/39. B12 M01/M05; FR-006/042/067/068/074; FHIR cancellation setelah review fakta/profil; BPJS sesuai kontrak; PKP3#02, PKP12#01; EA workflow/audit; UAT-V07. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; retry identik, payload berbeda konflik, state/version guard, rollback tanpa efek parsial. Maker-checker; approver independen; approval tidak berarti apply; recheck impact. Enum/permission/SOP/field kandidat belum freeze.

Request: `reason` (string, wajib). Response: `CorrectionView`.

### holistikApplyRegistrationCorrection

`POST /registration-corrections/{id}/apply` → 200. Izin: registration.correct. Lock dan recheck version/dependencies; blokir started/signed/dispense/payment; eligible cancel update local states + audit/outbox atomik; tidak destructive cascade; reversal terpisah.

Scope organisasi/actor dari server, no-store dan audit aman. Idempotency-Key; mutasi + audit/outbox atomik sesuai kebijakan, replay identik tidak menggandakan efek. If-Match versi aggregate terkait; 409 baseline, 412/428 usulan.

Trace Doc12/TR-04-07, Doc10/11/38/39. B12 M01/M05; FR-006/042/067/068/074; FHIR cancellation setelah review fakta/profil; BPJS sesuai kontrak; PKP3#02, PKP12#01; EA workflow/audit; UAT-V07. EP internal kandidat, evidence GAP.

Acceptance (belum diuji): skenario valid; akses lintas tenant ditolak; retry identik, payload berbeda konflik, state/version guard, rollback tanpa efek parsial. Lock dan recheck version/dependencies; blokir started/signed/dispense/payment; eligible cancel update local states + audit/outbox atomik; tidak destructive cascade; reversal terpisah. Enum/permission/SOP/field kandidat belum freeze.

Request: tanpa body. Response: `CorrectionView`.

## Batas freeze batch 2

P11 tetap kandidat, conditional fields dan legal basis harus ditinjau. P15 belum dimasukkan. P03 appointment/non-self-pay belum berubah. DTO response, enum, patch allowlist, display credential, eligibility contract, evidence, maker-checker SOP, 409 vs 412/428 perlu freeze. Tidak ada implementasi atau eksekusi.


## P11 procedure-specific extension (v0.5.1-draft)

Procedure consent extension (Doc18/TR-06-05): for procedure category/purpose, require procedureOrderId, orderVersion, explanationId and exact template/scope/authority. Existing general-service request unchanged. For revoke, consentId, reason and If-Match required; verify existing procedure binding and coordinate order/consent lock. Refusal/revoke blocks prospective action; in-progress outcome follows safety SOP, do not erase actual. Explanation is not consent decision. How consentRecordId is provisioned before explanation and category discriminator need freeze. No generic override.

Clinical counterpart: [Clinical extension](../../openapi/clinical-extension.json). Synthetic example:
```json
{
  "patientId": "40000000-0000-4000-8000-000000000040",
  "action": "accept",
  "signerType": "patient",
  "decisionAt": "2026-11-29T02:00:00Z",
  "templateId": "40000000-0000-4000-8000-000000000041",
  "purpose": "procedure",
  "scope": "specific_order",
  "procedureOrderId": "61000000-0000-4000-8000-000000000060",
  "orderVersion": 1,
  "explanationId": "61000000-0000-4000-8000-000000000061"
}
```


## Worklist canonical state v0.5.2-draft

Doc10 and Doc38 define arrived/in_progress/finished/cancelled. Previous completed and entered_in_error local enum corrected in draft; registration completed, FHIR entered-in-error mapping separate and not automatic. P15 [Clinical Extension](../../openapi/clinical-extension.json), not duplicate. Baseline sprint unchanged.
