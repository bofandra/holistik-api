# Jadwal dan kalender — TR-00-05

[Mastering API Reference](README.md) · DRAFT · Base /api/v1 · Tanpa mock/backend.

**Traceability:** FR-005/069; US-CORE-10 · FHIR Schedule/Slot bukan default · BPJS Mobile JKN/PCare kondisional · Akreditasi PKP3/TKK2#01 · EA Scheduling.

**Data model kandidat:** master.operating_hours, calendar_exception, practitioner_schedule, schedule_exception. **Event terkait:** ScheduleChanged. Event domain tidak dibuat oleh GET. Bukti aktual masih GAP.

## GET `/schedules`

Operation ID: `holistikListSchedules` · Dokumen 03 · **Kandidat tambahan**

**Permission:** schedule.read.

**Aturan dan alur:** Filter effective window; kalender lokal klinik.

**Query**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `practitionerId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `unitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `from` | string (date) | Opsional/kondisional | Field kandidat from; lihat aturan operasi. |
| `to` | string (date) | Opsional/kondisional | Field kandidat to; lihat aturan operasi. |

Path/header: Bearer token; cursor/limit 1–100.

**Respons:** 200 data array; item DTO belum freeze.

**Error:** 401/403/404/422/429/503. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → hasil sesuai filter, tanpa mutasi domain.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Filter effective window; kalender lokal klinik.

---

## POST `/operating-hours`

Operation ID: `holistikCreateOperatingHours` · Dokumen 03 · **Kandidat tambahan**

**Permission:** schedule.manage.

**Aturan dan alur:** ISO weekday 1–7; jam lokal; lintas tengah malam eksplisit; status draft.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `unitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `weekday` | integer | Ya | ISO 1–7. |
| `openTime` | string | Ya | Field kandidat openTime; lihat aturan operasi. |
| `closeTime` | string | Ya | Field kandidat closeTime; lihat aturan operasi. |
| `spansMidnight` | boolean | Ya | Field kandidat spansMidnight; lihat aturan operasi. |
| `effectiveFrom` | string (date) | Ya | Awal interval efektif. |
| `effectiveTo` | string (date) | Opsional/kondisional | Akhir eksklusif; sesudah awal. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: ISO weekday 1–7; jam lokal; lintas tengah malam eksplisit; status draft.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## POST `/calendar-exceptions`

Operation ID: `holistikCreateCalendarException` · Dokumen 03 · **Kandidat tambahan**

**Permission:** schedule.manage.

**Aturan dan alur:** closed/override; jam wajib jika override; penutupan klinik mengalahkan override unit kecuali kebijakan eksplisit.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `unitId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `localDate` | string (date) | Ya | Field kandidat localDate; lihat aturan operasi. |
| `kind` | string [closed, override] | Ya | Field kandidat kind; lihat aturan operasi. |
| `openTime` | string | Opsional/kondisional | Field kandidat openTime; lihat aturan operasi. |
| `closeTime` | string | Opsional/kondisional | Field kandidat closeTime; lihat aturan operasi. |
| `reason` | string | Ya | Alasan tindakan, tanpa PHI. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: closed/override; jam wajib jika override; penutupan klinik mengalahkan override unit kecuali kebijakan eksplisit.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## POST `/practitioner-schedules`

Operation ID: `holistikCreateSchedule` · Dokumen 03 · **Kandidat tambahan**

**Permission:** schedule.manage.

**Aturan dan alur:** Draft; slot/capacity positif, end>start; referensi tenant-safe.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `practitionerId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `unitId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `locationId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `weekday` | integer | Ya | ISO 1–7. |
| `startTime` | string | Ya | Field kandidat startTime; lihat aturan operasi. |
| `endTime` | string | Ya | Field kandidat endTime; lihat aturan operasi. |
| `slotMinutes` | integer | Ya | Field kandidat slotMinutes; lihat aturan operasi. |
| `capacity` | integer | Ya | Field kandidat capacity; lihat aturan operasi. |
| `effectiveFrom` | string (date) | Ya | Awal interval efektif. |
| `effectiveTo` | string (date) | Opsional/kondisional | Akhir eksklusif; sesudah awal. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Draft; slot/capacity positif, end>start; referensi tenant-safe.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.

---

## POST `/practitioner-schedules/{id}/publish`

Operation ID: `holistikPublishSchedule` · Dokumen 03 · **Kandidat tambahan**

**Permission:** schedule.approve.

**Aturan dan alur:** Cek overlap dokter/lokasi lintas unit, izin, credential, privilege, jam efektif secara atomik; 409 SCHEDULE_CONFLICT.

**Body**

**Belum ditentukan** — bukan command tanpa body.

Path/header: `id`, `Idempotency-Key`, `If-Match`

**Respons:** 200 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik; 412/428 usulan. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 200; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: Cek overlap dokter/lokasi lintas unit, izin, credential, privilege, jam efektif secara atomik; 409 SCHEDULE_CONFLICT.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.
- AC-5: Versi stale/hilang ditolak sebelum mutasi; 412/428 masih usulan.

---

## POST `/schedule-exceptions`

Operation ID: `holistikCreateException` · Dokumen 03 · **Kandidat tambahan**

**Permission:** schedule.manage.

**Aturan dan alur:** substitute memerlukan praktisi pengganti berprivilege; booking terdampak tidak dibatalkan diam-diam.

**Body**

| Field | Tipe | Wajib | Penjelasan |
|---|---|---|---|
| `scheduleId` | string (uuid) | Ya | UUID referensi; scope diverifikasi server. |
| `localDate` | string (date) | Ya | Field kandidat localDate; lihat aturan operasi. |
| `kind` | string [leave, cancel, substitute] | Ya | Field kandidat kind; lihat aturan operasi. |
| `substitutePractitionerId` | string (uuid) | Opsional/kondisional | UUID referensi; scope diverifikasi server. |
| `reason` | string | Ya | Alasan tindakan, tanpa PHI. |

Path/header: `Idempotency-Key`

**Respons:** 201 data object; DTO detail belum freeze.

**Error:** 401/403/404/422/429/503; 409 konflik. Error envelope code, message, field_errors, trace_id. Jangan tampilkan stack trace/PII.

**Acceptance:**
- AC-1: Request sah → 201; perubahan dan audit atomik sesuai lifecycle.
- AC-2: Scope/permission tidak sah → 403/404; tidak ada data/efek lintas tenant.
- AC-3: substitute memerlukan praktisi pengganti berprivilege; booking terdampak tidak dibatalkan diam-diam.
- AC-4: Retry identik tidak menggandakan efek; payload beda dengan key sama → 409.


